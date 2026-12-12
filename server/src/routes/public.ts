import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { env } from '../config/env.js';
import {
  COMPANY_PROFILE,
  EngagementModel,
  EnquiryRecord,
  readDb,
  writeDb,
} from '../data/store.js';
import { sanitizeFilename } from '../utils/slugify.js';

export const publicRouter = Router();

fs.mkdirSync(env.paths.uploadsDir, { recursive: true });

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.svg',
  '.ai',
  '.eps',
  '.doc',
  '.docx',
  '.zip',
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, env.paths.uploadsDir),
    filename: (_req, file, cb) => {
      const safe = sanitizeFilename(file.originalname || 'attachment');
      cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safe}`);
    },
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(
        new Error(
          'Unsupported file format. Accepted formats: PDF, PNG, JPG, WEBP, SVG, AI, EPS, DOC, DOCX, ZIP.',
        ),
      );
      return;
    }
    cb(null, true);
  },
});

function isServicePubliclyAvailable(
  service: { status: string; publicVisible: boolean; categoryId: string },
  visibleCategoryIds: Set<string>,
): boolean {
  return (
    service.status === 'Active' &&
    service.publicVisible === true &&
    visibleCategoryIds.has(service.categoryId)
  );
}

publicRouter.get('/company', (_req, res) => {
  const db = readDb();
  const visibleCatIds = new Set(
    db.categories.filter((c) => c.publicVisible).map((c) => c.id),
  );
  const activeServiceCount = db.services.filter((s) =>
    isServicePubliclyAvailable(s, visibleCatIds),
  ).length;

  res.json({
    company: COMPANY_PROFILE,
    stats: {
      activeServices: activeServiceCount,
      categories: visibleCatIds.size,
      foundedYear: COMPANY_PROFILE.foundedYear,
    },
  });
});

publicRouter.get('/categories', (_req, res) => {
  const db = readDb();
  const visibleCategories = db.categories
    .filter((c) => c.publicVisible)
    .sort((a, b) => a.order - b.order)
    .map((cat) => {
      const activeServices = db.services.filter(
        (s) =>
          s.categoryId === cat.id &&
          s.status === 'Active' &&
          s.publicVisible === true,
      );
      const subcategories = Array.from(
        new Set(
          activeServices
            .map((s) => s.subcategory)
            .filter((sub): sub is string => Boolean(sub)),
        ),
      );
      return {
        ...cat,
        serviceCount: activeServices.length,
        subcategories,
      };
    });

  res.json({ categories: visibleCategories });
});

publicRouter.get('/services', (req, res) => {
  const db = readDb();
  const visibleCatIds = new Set(
    db.categories.filter((c) => c.publicVisible).map((c) => c.id),
  );

  const categoryParam = String(req.query.category || '').trim().toLowerCase();
  const subcategoryParam = String(req.query.subcategory || '').trim().toLowerCase();
  const searchParam = String(req.query.q || '').trim().toLowerCase();

  let services = db.services.filter((s) => isServicePubliclyAvailable(s, visibleCatIds));

  if (categoryParam && categoryParam !== 'all') {
    const matchingCat = db.categories.find(
      (c) =>
        c.slug.toLowerCase() === categoryParam ||
        c.id.toLowerCase() === categoryParam ||
        c.name.toLowerCase() === categoryParam,
    );
    services = matchingCat
      ? services.filter((s) => s.categoryId === matchingCat.id)
      : [];
  }

  if (subcategoryParam && subcategoryParam !== 'all') {
    services = services.filter(
      (s) => (s.subcategory || '').toLowerCase() === subcategoryParam,
    );
  }

  if (searchParam) {
    services = services.filter(
      (s) =>
        s.name.toLowerCase().includes(searchParam) ||
        s.categoryName.toLowerCase().includes(searchParam) ||
        (s.subcategory || '').toLowerCase().includes(searchParam),
    );
  }

  res.json({ services, total: services.length });
});

publicRouter.get('/services/:slug', (req, res) => {
  const db = readDb();
  const visibleCatIds = new Set(
    db.categories.filter((c) => c.publicVisible).map((c) => c.id),
  );

  const service = db.services.find((s) => s.slug === req.params.slug);
  if (!service || !isServicePubliclyAvailable(service, visibleCatIds)) {
    res.status(404).json({ error: 'Service not found or currently unavailable.' });
    return;
  }

  const category = db.categories.find((c) => c.id === service.categoryId) || null;
  const relatedServices = db.services
    .filter(
      (s) =>
        s.id !== service.id &&
        s.categoryId === service.categoryId &&
        isServicePubliclyAvailable(s, visibleCatIds),
    )
    .slice(0, 6);

  res.json({ service, category, relatedServices });
});

publicRouter.get('/portfolio', (_req, res) => {
  const db = readDb();
  const projects = db.portfolio.filter((p) => p.publicVisible);
  res.json({ projects });
});

publicRouter.get('/crm-projects', (_req, res) => {
  const db = readDb();
  const projects = db.crmProjects.filter((p) => p.publicVisible);
  res.json({ projects });
});

publicRouter.get('/crm-screenshots/:filename', (req, res) => {
  const safeName = path.basename(req.params.filename || '');
  const dir = path.join(env.paths.uploadsDir, 'crm-screenshots');
  const fullPath = path.join(dir, safeName);
  if (!safeName || !fs.existsSync(fullPath)) {
    res.status(404).json({ error: 'Screenshot not found.' });
    return;
  }
  res.sendFile(fullPath);
});

publicRouter.post('/enquiries', (req, res) => {
  upload.single('attachment')(req, res, (uploadErr) => {
    if (uploadErr) {
      res.status(400).json({
        error: uploadErr instanceof Error ? uploadErr.message : 'File upload failed.',
      });
      return;
    }

    const body = req.body as Record<string, string | undefined>;
    const customerName = (body.customerName || '').trim();
    const companyName = (body.companyName || '').trim();
    const email = (body.email || '').trim();
    const phone = (body.phone || '').trim();
    const requiredService = (body.requiredService || '').trim();
    const engagementModelRaw = (body.engagementModel || '').trim();
    const projectDescription = (body.projectDescription || '').trim();

    const errors: Record<string, string> = {};
    if (customerName.length < 2) {
      errors.customerName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (phone.replace(/\D/g, '').length < 7) {
      errors.phone = 'Please enter a valid phone number.';
    }
    if (!requiredService) {
      errors.requiredService = 'Please select a required service.';
    }
    if (
      engagementModelRaw !== 'Managed Monthly Consultation Retainer' &&
      engagementModelRaw !== 'Structured Project'
    ) {
      errors.engagementModel = 'Please choose an engagement model.';
    }
    if (projectDescription.length < 10) {
      errors.projectDescription =
        'Please share a brief description of your requirement (at least 10 characters).';
    }

    if (Object.keys(errors).length > 0) {
      if (req.file) {
        fs.unlink(req.file.path, () => {});
      }
      res.status(400).json({
        error: 'Please check the highlighted form fields.',
        fields: errors,
      });
      return;
    }

    const db = readDb();
    const nextNum = db.enquiries.length + 101;
    const referenceCode = `WIMP-ENQ-${new Date().getFullYear()}-${nextNum}`;

    const record: EnquiryRecord = {
      id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      referenceCode,
      customerName,
      companyName,
      email,
      phone,
      requiredService,
      engagementModel: engagementModelRaw as EngagementModel,
      projectDescription,
      attachment: req.file
        ? {
            originalName: req.file.originalname,
            storedName: req.file.filename,
            mimeType: req.file.mimetype,
            sizeBytes: req.file.size,
          }
        : null,
      status: 'New',
      staffNotes: '',
      createdAt: new Date().toISOString(),
    };

    db.enquiries.unshift(record);
    writeDb(db);

    res.status(201).json({
      message: 'Your consultation request has been received by WIMPRESSION.',
      referenceCode: record.referenceCode,
      createdAt: record.createdAt,
    });
  });
});
