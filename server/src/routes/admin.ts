import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { getCrmAdapter } from '../adapters/crmAdapter.js';
import { env } from '../config/env.js';
import {
  CrmProjectCategory,
  CrmProjectRecord,
  EnquiryStatus,
  OrderStatus,
  PortfolioRecord,
  readDb,
  SampleOrderRecord,
  ServiceRecord,
  ServiceStatus,
  writeDb,
} from '../data/store.js';
import {
  createAdminSessionToken,
  requireAdmin,
  SESSION_COOKIE_NAME,
  verifyAdminCredentials,
  verifyAdminSessionToken,
} from '../middleware/auth.js';
import { sanitizeFilename, slugify } from '../utils/slugify.js';

export const adminRouter = Router();

const CRM_SCREENSHOTS_DIR = path.join(env.paths.uploadsDir, 'crm-screenshots');
fs.mkdirSync(CRM_SCREENSHOTS_DIR, { recursive: true });

const ALLOWED_IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg']);
const VALID_CRM_CATEGORIES = new Set<CrmProjectCategory>([
  'CRM Dashboards',
  'Customer Management Interfaces',
  'Sales Management Systems',
  'Inventory Management Dashboards',
  'Business Management Software',
  'Other Completed CRM Projects',
]);

const crmScreenshotUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, CRM_SCREENSHOTS_DIR),
    filename: (_req, file, cb) => {
      const safe = sanitizeFilename(file.originalname || 'screenshot.png');
      cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safe}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
      cb(new Error('Unsupported screenshot format. Allowed: PNG, JPG, JPEG, WEBP, SVG.'));
      return;
    }
    cb(null, true);
  },
});

adminRouter.post('/login', (req, res) => {
  const { email, password } = (req.body || {}) as {
    email?: string;
    password?: string;
  };

  if (!email || !password || !verifyAdminCredentials(email, password)) {
    res.status(401).json({ error: 'Invalid administrator email or password.' });
    return;
  }

  const token = createAdminSessionToken(email.trim().toLowerCase());
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 1000 * 60 * 60 * 8,
    path: '/',
  });

  res.json({
    authenticated: true,
    admin: { email: email.trim().toLowerCase() },
  });
});

adminRouter.post('/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.json({ authenticated: false });
});

adminRouter.get('/me', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = verifyAdminSessionToken(token);
  if (!session) {
    res.status(401).json({ authenticated: false });
    return;
  }
  res.json({
    authenticated: true,
    admin: { email: session.email },
    defaultPasswordWarning: env.isDefaultAdminPassword,
  });
});

// Protect all routes below
adminRouter.use(requireAdmin);

adminRouter.get('/overview', (_req, res) => {
  const db = readDb();
  const crm = getCrmAdapter().getIntegrationStatus();

  res.json({
    counts: {
      totalServices: db.services.length,
      activeServices: db.services.filter((s) => s.status === 'Active').length,
      publiclyVisibleServices: db.services.filter(
        (s) => s.status === 'Active' && s.publicVisible,
      ).length,
      categories: db.categories.length,
      portfolioProjects: db.portfolio.length,
      enquiriesTotal: db.enquiries.length,
      enquiriesNew: db.enquiries.filter((e) => e.status === 'New').length,
      sampleOrders: db.sampleOrders.length,
    },
    crmStatus: crm,
    crmSettings: db.crmSettings,
  });
});

// --- CATEGORIES ---
adminRouter.get('/categories', (_req, res) => {
  const db = readDb();
  res.json({
    categories: [...db.categories].sort((a, b) => a.order - b.order),
  });
});

adminRouter.patch('/categories/:id', (req, res) => {
  const db = readDb();
  const cat = db.categories.find((c) => c.id === req.params.id);
  if (!cat) {
    res.status(404).json({ error: 'Category not found.' });
    return;
  }

  const { name, description, publicVisible } = req.body as Partial<{
    name: string;
    description: string;
    publicVisible: boolean;
  }>;

  if (typeof name === 'string' && name.trim()) {
    cat.name = name.trim();
    cat.slug = slugify(cat.name);
    for (const svc of db.services) {
      if (svc.categoryId === cat.id) svc.categoryName = cat.name;
    }
  }
  if (typeof description === 'string') {
    cat.description = description.trim();
  }
  if (typeof publicVisible === 'boolean') {
    cat.publicVisible = publicVisible;
  }

  writeDb(db);
  res.json({ category: cat });
});

// --- SERVICES ---
adminRouter.get('/services', (_req, res) => {
  const db = readDb();
  res.json({ services: db.services, categories: db.categories });
});

adminRouter.post('/services', (req, res) => {
  const db = readDb();
  const body = req.body as Partial<ServiceRecord>;
  const name = (body.name || '').trim();
  const category = db.categories.find((c) => c.id === body.categoryId);

  if (!name || !category) {
    res.status(400).json({ error: 'Service name and valid category are required.' });
    return;
  }

  let baseSlug = slugify(name);
  let slug = baseSlug;
  let counter = 1;
  while (db.services.some((s) => s.slug === slug)) {
    counter += 1;
    slug = `${baseSlug}-${counter}`;
  }

  const status: ServiceStatus = body.status === 'Inactive' ? 'Inactive' : 'Active';

  const nextService: ServiceRecord = {
    id: `svc-${Date.now()}`,
    name,
    slug,
    categoryId: category.id,
    categoryName: category.name,
    subcategory: body.subcategory?.trim() || null,
    status,
    publicVisible:
      status === 'Inactive' ? false : body.publicVisible ?? true,
    notes: body.notes?.trim() || '',
    introduction: body.introduction?.trim() || '',
    scopeOfWork: Array.isArray(body.scopeOfWork)
      ? body.scopeOfWork.map((x) => String(x).trim()).filter(Boolean)
      : [],
    deliverables: Array.isArray(body.deliverables)
      ? body.deliverables.map((x) => String(x).trim()).filter(Boolean)
      : [],
    workingProcess:
      Array.isArray(body.workingProcess) && body.workingProcess.length > 0
        ? body.workingProcess.map((x) => String(x).trim()).filter(Boolean)
        : ['Enquiry', 'Quotation', 'Design', 'Your approval', 'Delivery'],
    imageUrl: body.imageUrl?.trim() || '',
  };

  db.services.push(nextService);
  writeDb(db);
  res.status(201).json({ service: nextService });
});

adminRouter.patch('/services/:id', (req, res) => {
  const db = readDb();
  const svc = db.services.find((s) => s.id === req.params.id);
  if (!svc) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }

  const body = req.body as Partial<ServiceRecord>;

  if (typeof body.name === 'string' && body.name.trim()) {
    svc.name = body.name.trim();
  }
  if (typeof body.categoryId === 'string') {
    const cat = db.categories.find((c) => c.id === body.categoryId);
    if (cat) {
      svc.categoryId = cat.id;
      svc.categoryName = cat.name;
    }
  }
  if (body.subcategory !== undefined) {
    svc.subcategory = body.subcategory ? body.subcategory.trim() : null;
  }
  if (body.status === 'Active' || body.status === 'Inactive') {
    svc.status = body.status;
    if (body.status === 'Inactive') {
      svc.publicVisible = false;
    }
  }
  if (typeof body.publicVisible === 'boolean') {
    svc.publicVisible = svc.status === 'Active' ? body.publicVisible : false;
  }
  if (typeof body.notes === 'string') svc.notes = body.notes;
  if (typeof body.introduction === 'string') svc.introduction = body.introduction;
  if (Array.isArray(body.scopeOfWork)) {
    svc.scopeOfWork = body.scopeOfWork.map((x) => String(x).trim()).filter(Boolean);
  }
  if (Array.isArray(body.deliverables)) {
    svc.deliverables = body.deliverables.map((x) => String(x).trim()).filter(Boolean);
  }
  if (Array.isArray(body.workingProcess)) {
    svc.workingProcess = body.workingProcess.map((x) => String(x).trim()).filter(Boolean);
  }
  if (typeof body.imageUrl === 'string') svc.imageUrl = body.imageUrl.trim();

  writeDb(db);
  res.json({ service: svc });
});

adminRouter.delete('/services/:id', (req, res) => {
  const db = readDb();
  const idx = db.services.findIndex((s) => s.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }
  const [removed] = db.services.splice(idx, 1);
  writeDb(db);
  res.json({ deleted: removed.id });
});

// --- PORTFOLIO ---
adminRouter.get('/portfolio', (_req, res) => {
  const db = readDb();
  res.json({ projects: db.portfolio });
});

adminRouter.post('/portfolio', (req, res) => {
  const db = readDb();
  const body = req.body as Partial<PortfolioRecord>;
  const clientName = (body.clientName || '').trim();
  if (!clientName) {
    res.status(400).json({ error: 'Client name is required.' });
    return;
  }

  const project: PortfolioRecord = {
    id: `port-${Date.now()}`,
    clientName,
    slug: slugify(clientName),
    logoUrl: (body.logoUrl || '').trim(),
    referenceStatus: 'Verified Reference',
    summary: (body.summary || 'Verified brand reference for WIMPRESSION Technologies.').trim(),
    servicesProvided: Array.isArray(body.servicesProvided)
      ? body.servicesProvided.map((x) => String(x).trim()).filter(Boolean)
      : [],
    publicVisible: body.publicVisible ?? true,
    approvalNote: (
      body.approvalNote ||
      'Detailed project scope and deliverables subject to client & management approval.'
    ).trim(),
  };

  db.portfolio.push(project);
  writeDb(db);
  res.status(201).json({ project });
});

adminRouter.patch('/portfolio/:id', (req, res) => {
  const db = readDb();
  const proj = db.portfolio.find((p) => p.id === req.params.id);
  if (!proj) {
    res.status(404).json({ error: 'Portfolio entry not found.' });
    return;
  }
  const body = req.body as Partial<PortfolioRecord>;
  if (typeof body.clientName === 'string' && body.clientName.trim()) {
    proj.clientName = body.clientName.trim();
  }
  if (typeof body.logoUrl === 'string') proj.logoUrl = body.logoUrl.trim();
  if (typeof body.summary === 'string') proj.summary = body.summary.trim();
  if (Array.isArray(body.servicesProvided)) {
    proj.servicesProvided = body.servicesProvided.map((x) => String(x).trim()).filter(Boolean);
  }
  if (typeof body.publicVisible === 'boolean') proj.publicVisible = body.publicVisible;
  if (typeof body.approvalNote === 'string') proj.approvalNote = body.approvalNote.trim();

  writeDb(db);
  res.json({ project: proj });
});

adminRouter.delete('/portfolio/:id', (req, res) => {
  const db = readDb();
  const idx = db.portfolio.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Portfolio entry not found.' });
    return;
  }
  const [removed] = db.portfolio.splice(idx, 1);
  writeDb(db);
  res.json({ deleted: removed.id });
});

// --- ENQUIRIES ---
adminRouter.get('/enquiries', (_req, res) => {
  const db = readDb();
  res.json({ enquiries: db.enquiries });
});

adminRouter.patch('/enquiries/:id', (req, res) => {
  const db = readDb();
  const enq = db.enquiries.find((e) => e.id === req.params.id);
  if (!enq) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  const { status, staffNotes } = req.body as {
    status?: EnquiryStatus;
    staffNotes?: string;
  };
  if (status && ['New', 'In Review', 'Quoted', 'Archived'].includes(status)) {
    enq.status = status;
  }
  if (typeof staffNotes === 'string') {
    enq.staffNotes = staffNotes;
  }
  writeDb(db);
  res.json({ enquiry: enq });
});

adminRouter.get('/enquiries/:id/attachment', (req, res) => {
  const db = readDb();
  const enq = db.enquiries.find((e) => e.id === req.params.id);
  if (!enq || !enq.attachment) {
    res.status(404).json({ error: 'Attachment not found.' });
    return;
  }
  const filePath = path.join(env.paths.uploadsDir, path.basename(enq.attachment.storedName));
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Attachment file missing on server.' });
    return;
  }
  res.download(filePath, enq.attachment.originalName);
});

// --- ORDERS (SAMPLE DEMO DATA SUBJECT TO CRM INTEGRATION) ---
adminRouter.get('/orders', (_req, res) => {
  const db = readDb();
  res.json({
    orders: db.sampleOrders,
    crmStatus: getCrmAdapter().getIntegrationStatus(),
  });
});

adminRouter.post('/orders', (req, res) => {
  const db = readDb();
  const body = req.body as Partial<SampleOrderRecord>;
  if (!body.orderNumber || !body.registeredPhone) {
    res.status(400).json({ error: 'Order number and registered phone are required.' });
    return;
  }
  const nextOrder: SampleOrderRecord = {
    id: `ord-demo-${Date.now()}`,
    orderNumber: body.orderNumber.trim().toUpperCase(),
    registeredPhone: body.registeredPhone.trim(),
    customerLabel: (body.customerLabel || 'Sample Customer').trim(),
    orderDate: body.orderDate || new Date().toISOString().slice(0, 10),
    servicesOrdered: Array.isArray(body.servicesOrdered)
      ? body.servicesOrdered.map((x) => String(x).trim()).filter(Boolean)
      : [],
    status: (['Received', 'In Production', 'Ready', 'Delivered'].includes(String(body.status))
      ? body.status
      : 'Received') as OrderStatus,
    expectedDeliveryDate: body.expectedDeliveryDate || '',
    amountPaid: body.amountPaid || 'INR 0',
    amountDue: body.amountDue || 'INR 0',
    internalNotes: body.internalNotes || '',
    assignedStaff: body.assignedStaff || '',
    isSampleDemo: true,
    updatedAt: new Date().toISOString(),
  };

  db.sampleOrders.unshift(nextOrder);
  writeDb(db);
  res.status(201).json({ order: nextOrder });
});

adminRouter.patch('/orders/:id', (req, res) => {
  const db = readDb();
  const ord = db.sampleOrders.find((o) => o.id === req.params.id);
  if (!ord) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  const body = req.body as Partial<SampleOrderRecord>;
  if (body.status && ['Received', 'In Production', 'Ready', 'Delivered'].includes(body.status)) {
    ord.status = body.status;
  }
  if (typeof body.expectedDeliveryDate === 'string') {
    ord.expectedDeliveryDate = body.expectedDeliveryDate;
  }
  if (typeof body.amountPaid === 'string') ord.amountPaid = body.amountPaid;
  if (typeof body.amountDue === 'string') ord.amountDue = body.amountDue;
  if (typeof body.internalNotes === 'string') ord.internalNotes = body.internalNotes;
  if (Array.isArray(body.servicesOrdered)) {
    ord.servicesOrdered = body.servicesOrdered.map((x) => String(x).trim()).filter(Boolean);
  }
  ord.updatedAt = new Date().toISOString();

  writeDb(db);
  res.json({ order: ord });
});

adminRouter.delete('/orders/:id', (req, res) => {
  const db = readDb();
  const idx = db.sampleOrders.findIndex((o) => o.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  const [removed] = db.sampleOrders.splice(idx, 1);
  writeDb(db);
  res.json({ deleted: removed.id });
});

// --- CRM SETTINGS & APPROVAL CHECKLIST ---
adminRouter.get('/crm-settings', (_req, res) => {
  const db = readDb();
  res.json({
    crmSettings: db.crmSettings,
    crmStatus: getCrmAdapter().getIntegrationStatus(),
  });
});

adminRouter.patch('/crm-settings', (req, res) => {
  const db = readDb();
  const body = req.body as Partial<typeof db.crmSettings>;
  if (typeof body.crmName === 'string') db.crmSettings.crmName = body.crmName.trim();
  if (body.secondaryVerification === 'phone' || body.secondaryVerification === 'email') {
    db.crmSettings.secondaryVerification = body.secondaryVerification;
  }
  if (typeof body.showPaymentAmounts === 'boolean') {
    db.crmSettings.showPaymentAmounts = body.showPaymentAmounts;
  }
  if (typeof body.rateLimitMaxAttempts === 'number' && body.rateLimitMaxAttempts >= 2) {
    db.crmSettings.rateLimitMaxAttempts = Math.min(20, Math.floor(body.rateLimitMaxAttempts));
  }
  if (typeof body.rateLimitWindowMinutes === 'number' && body.rateLimitWindowMinutes >= 1) {
    db.crmSettings.rateLimitWindowMinutes = Math.min(120, Math.floor(body.rateLimitWindowMinutes));
  }
  if (body.approvalChecklist && typeof body.approvalChecklist === 'object') {
    db.crmSettings.approvalChecklist = {
      ...db.crmSettings.approvalChecklist,
      ...body.approvalChecklist,
    };
  }
  writeDb(db);
  res.json({
    crmSettings: db.crmSettings,
    crmStatus: getCrmAdapter().getIntegrationStatus(),
  });
});

// --- CRM PROJECT SHOWCASE SCREENSHOTS ---
adminRouter.get('/crm-projects', (_req, res) => {
  const db = readDb();
  res.json({ projects: db.crmProjects });
});

adminRouter.post('/crm-projects', (req, res) => {
  crmScreenshotUpload.single('screenshot')(req, res, (uploadErr) => {
    if (uploadErr) {
      res.status(400).json({
        error: uploadErr instanceof Error ? uploadErr.message : 'Screenshot upload failed.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, string | undefined>;
    const title = (body.title || '').trim();
    const description = (body.description || '').trim();
    const categoryRaw = (body.category || 'CRM Dashboards').trim() as CrmProjectCategory;
    const category: CrmProjectCategory = VALID_CRM_CATEGORIES.has(categoryRaw)
      ? categoryRaw
      : 'Other Completed CRM Projects';
    const manualUrl = (body.screenshotUrl || '').trim();

    if (!title) {
      if (req.file) fs.unlink(req.file.path, () => {});
      res.status(400).json({ error: 'Project title is required.' });
      return;
    }

    if (!req.file && !manualUrl) {
      res.status(400).json({
        error: 'Please upload a project screenshot image file (PNG, JPG, WEBP, SVG).',
      });
      return;
    }

    const db = readDb();
    const now = new Date().toISOString();
    const record: CrmProjectRecord = {
      id: `crm-proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      category,
      description,
      screenshotUrl: req.file
        ? `/api/crm-screenshots/${req.file.filename}`
        : manualUrl,
      storedFilename: req.file ? req.file.filename : null,
      publicVisible: body.publicVisible !== 'false',
      createdAt: now,
      updatedAt: now,
    };

    db.crmProjects.unshift(record);
    writeDb(db);
    res.status(201).json({ project: record });
  });
});

adminRouter.patch('/crm-projects/:id', (req, res) => {
  crmScreenshotUpload.single('screenshot')(req, res, (uploadErr) => {
    if (uploadErr) {
      res.status(400).json({
        error: uploadErr instanceof Error ? uploadErr.message : 'Screenshot upload failed.',
      });
      return;
    }

    const db = readDb();
    const proj = db.crmProjects.find((p) => p.id === req.params.id);
    if (!proj) {
      if (req.file) fs.unlink(req.file.path, () => {});
      res.status(404).json({ error: 'CRM project not found.' });
      return;
    }

    const body = (req.body || {}) as Record<string, string | boolean | undefined>;
    if (typeof body.title === 'string' && body.title.trim()) {
      proj.title = body.title.trim();
    }
    if (typeof body.description === 'string') {
      proj.description = body.description.trim();
    }
    if (
      typeof body.category === 'string' &&
      VALID_CRM_CATEGORIES.has(body.category.trim() as CrmProjectCategory)
    ) {
      proj.category = body.category.trim() as CrmProjectCategory;
    }
    if (typeof body.publicVisible === 'boolean') {
      proj.publicVisible = body.publicVisible;
    } else if (body.publicVisible === 'true' || body.publicVisible === 'false') {
      proj.publicVisible = body.publicVisible === 'true';
    }

    if (req.file) {
      if (proj.storedFilename) {
        const oldPath = path.join(CRM_SCREENSHOTS_DIR, path.basename(proj.storedFilename));
        fs.unlink(oldPath, () => {});
      }
      proj.storedFilename = req.file.filename;
      proj.screenshotUrl = `/api/crm-screenshots/${req.file.filename}`;
    } else if (typeof body.screenshotUrl === 'string' && body.screenshotUrl.trim()) {
      proj.screenshotUrl = body.screenshotUrl.trim();
    }

    proj.updatedAt = new Date().toISOString();
    writeDb(db);
    res.json({ project: proj });
  });
});

adminRouter.delete('/crm-projects/:id', (req, res) => {
  const db = readDb();
  const idx = db.crmProjects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'CRM project not found.' });
    return;
  }
  const [removed] = db.crmProjects.splice(idx, 1);
  if (removed.storedFilename) {
    const filePath = path.join(CRM_SCREENSHOTS_DIR, path.basename(removed.storedFilename));
    fs.unlink(filePath, () => {});
  }
  writeDb(db);
  res.json({ deleted: removed.id });
});
