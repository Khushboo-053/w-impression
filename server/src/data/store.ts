import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';

export type ServiceStatus = 'Active' | 'Inactive';
export type EngagementModel =
  | 'Managed Monthly Consultation Retainer'
  | 'Structured Project';
export type EnquiryStatus = 'New' | 'In Review' | 'Quoted' | 'Archived';
export type OrderStatus = 'Received' | 'In Production' | 'Ready' | 'Delivered';

export interface CategoryRecord {
  id: string;
  order: number;
  excelCode: string;
  name: string;
  slug: string;
  description: string;
  publicVisible: boolean;
}

export interface ServiceRecord {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  subcategory: string | null;
  status: ServiceStatus;
  publicVisible: boolean;
  notes: string;
  introduction: string;
  scopeOfWork: string[];
  deliverables: string[];
  workingProcess: string[];
  imageUrl: string;
}

export interface PortfolioRecord {
  id: string;
  clientName: string;
  slug: string;
  logoUrl: string;
  referenceStatus: 'Verified Reference';
  summary: string;
  servicesProvided: string[];
  publicVisible: boolean;
  approvalNote: string;
}

export interface EnquiryAttachment {
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface EnquiryRecord {
  id: string;
  referenceCode: string;
  customerName: string;
  companyName: string;
  email: string;
  phone: string;
  requiredService: string;
  engagementModel: EngagementModel;
  projectDescription: string;
  attachment: EnquiryAttachment | null;
  status: EnquiryStatus;
  staffNotes: string;
  createdAt: string;
}

export interface SampleOrderRecord {
  id: string;
  orderNumber: string;
  registeredPhone: string;
  customerLabel: string;
  orderDate: string;
  servicesOrdered: string[];
  status: OrderStatus;
  expectedDeliveryDate: string;
  amountPaid: string;
  amountDue: string;
  internalNotes: string;
  assignedStaff: string;
  isSampleDemo: true;
  updatedAt: string;
}

export interface CrmSettingsRecord {
  crmName: string;
  secondaryVerification: 'phone' | 'email';
  showPaymentAmounts: boolean;
  rateLimitMaxAttempts: number;
  rateLimitWindowMinutes: number;
  approvalChecklist: {
    crmPlatformConfirmed: boolean;
    crmApiCredentialsProvided: boolean;
    orderFieldsApproved: boolean;
    paymentVisibilityApproved: boolean;
    structuredProjectModelApproved: boolean;
    serviceDescriptionsApproved: boolean;
    portfolioCaseStudiesApproved: boolean;
  };
}

export type CrmProjectCategory =
  | 'CRM Dashboards'
  | 'Customer Management Interfaces'
  | 'Sales Management Systems'
  | 'Inventory Management Dashboards'
  | 'Business Management Software'
  | 'Other Completed CRM Projects';

export interface CrmProjectRecord {
  id: string;
  title: string;
  category: CrmProjectCategory;
  description: string;
  screenshotUrl: string;
  storedFilename: string | null;
  publicVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DatabaseSchema {
  categories: CategoryRecord[];
  services: ServiceRecord[];
  portfolio: PortfolioRecord[];
  crmProjects: CrmProjectRecord[];
  enquiries: EnquiryRecord[];
  sampleOrders: SampleOrderRecord[];
  crmSettings: CrmSettingsRecord;
}

const DB_FILE = path.join(env.paths.dataDir, 'db.json');
const SEED_FILE = path.join(env.paths.dataDir, 'catalogue-seed.json');

const CATEGORY_DEFAULT_DESCRIPTIONS: Record<string, string> = {
  'cat-01': 'Visual identity systems, brand guidelines, graphic design, and marketing creatives.',
  'cat-02': 'Product labels, menus, tags, cards, stickers, and commercial print collateral.',
  'cat-03': 'Food packaging, pouch and wrapper artwork, jar and bottle labels, and structural mockups.',
  'cat-04': 'Acrylic cutting and engraving, business signage, nameplates, and promotional products.',
  'cat-05': 'Custom 3D printing, product prototyping, functional components, and small-batch manufacturing.',
  'cat-06': 'Business websites, WordPress platforms, e-commerce stores, web applications, and maintenance.',
  'cat-07': 'Social media management, paid Meta and Google campaigns, SEO, lead generation, and analytics.',
  'cat-08': 'Product, food, and commercial photography alongside video and social media content.',
  'cat-09': 'Custom ERP software, accounting, HR & payroll, inventory, CRM, process automation, and AI solutions.',
};

function createInitialDb(): DatabaseSchema {
  const rawSeed = fs.readFileSync(SEED_FILE, 'utf-8');
  const parsed = JSON.parse(rawSeed) as {
    categories: Array<Omit<CategoryRecord, 'description'>>;
    services: ServiceRecord[];
  };

  const categories: CategoryRecord[] = parsed.categories.map((cat) => ({
    ...cat,
    description: CATEGORY_DEFAULT_DESCRIPTIONS[cat.id] || '',
  }));

  const portfolio: PortfolioRecord[] = [
    {
      id: 'port-01',
      clientName: 'Welkin Farmstead',
      slug: 'welkin-farmstead',
      logoUrl: '/images/welkin-farmstead-logo.png',
      referenceStatus: 'Verified Reference',
      summary: 'Verified brand reference for WIMPRESSION Technologies.',
      servicesProvided: [],
      publicVisible: true,
      approvalNote: 'Detailed project scope, deliverables, and visual assets pending client & management approval.',
    },
    {
      id: 'port-02',
      clientName: 'Emec Holidays',
      slug: 'emec-holidays',
      logoUrl: '/images/emec-holidays-logo.png',
      referenceStatus: 'Verified Reference',
      summary: 'Verified brand reference for WIMPRESSION Technologies.',
      servicesProvided: [],
      publicVisible: true,
      approvalNote: 'Detailed project scope, deliverables, and visual assets pending client & management approval.',
    },
  ];

  const sampleOrders: SampleOrderRecord[] = [
    {
      id: 'ord-demo-01',
      orderNumber: 'WIMP-2026-1001',
      registeredPhone: '9876543210',
      customerLabel: 'Sample Customer A',
      orderDate: '2026-12-01',
      servicesOrdered: ['Logo Design & Brand Identity', 'Business Cards', 'Product Labels'],
      status: 'In Production',
      expectedDeliveryDate: '2026-12-18',
      amountPaid: 'INR 12,000',
      amountDue: 'INR 8,000',
      internalNotes: 'INTERNAL STAFF ONLY: Prepress proofing verified. Never return to public API.',
      assignedStaff: 'Production Desk A (Internal)',
      isSampleDemo: true,
      updatedAt: '2026-12-10T10:00:00.000Z',
    },
    {
      id: 'ord-demo-02',
      orderNumber: 'WIMP-2026-1002',
      registeredPhone: '9123456789',
      customerLabel: 'Sample Customer B',
      orderDate: '2026-11-22',
      servicesOrdered: ['Business Websites', 'SEO'],
      status: 'Ready',
      expectedDeliveryDate: '2026-12-14',
      amountPaid: 'INR 25,000',
      amountDue: 'INR 0',
      internalNotes: 'INTERNAL STAFF ONLY: Staging review pending sign-off.',
      assignedStaff: 'Web Engineering Desk (Internal)',
      isSampleDemo: true,
      updatedAt: '2026-12-11T14:30:00.000Z',
    },
    {
      id: 'ord-demo-03',
      orderNumber: 'WIMP-2026-1003',
      registeredPhone: '9988776655',
      customerLabel: 'Sample Customer C',
      orderDate: '2026-11-10',
      servicesOrdered: ['Food Packaging', 'Jar & Bottle Labels'],
      status: 'Delivered',
      expectedDeliveryDate: '2026-11-28',
      amountPaid: 'INR 18,500',
      amountDue: 'INR 0',
      internalNotes: 'INTERNAL STAFF ONLY: Handed over at Sopore studio desk.',
      assignedStaff: 'Packaging Production (Internal)',
      isSampleDemo: true,
      updatedAt: '2026-11-28T16:00:00.000Z',
    },
  ];

  return {
    categories,
    services: parsed.services,
    portfolio,
    crmProjects: [],
    enquiries: [],
    sampleOrders,
    crmSettings: {
      crmName: 'Not Yet Configured (Demo Mode Active)',
      secondaryVerification: 'phone',
      showPaymentAmounts: env.orderShowPaymentAmounts,
      rateLimitMaxAttempts: env.orderRateLimitMaxAttempts,
      rateLimitWindowMinutes: env.orderRateLimitWindowMinutes,
      approvalChecklist: {
        crmPlatformConfirmed: false,
        crmApiCredentialsProvided: false,
        orderFieldsApproved: false,
        paymentVisibilityApproved: false,
        structuredProjectModelApproved: false,
        serviceDescriptionsApproved: false,
        portfolioCaseStudiesApproved: false,
      },
    },
  };
}

let cachedDb: DatabaseSchema | null = null;

export function readDb(): DatabaseSchema {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    writeDb(initial);
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  cachedDb = JSON.parse(raw) as DatabaseSchema;
  if (!Array.isArray(cachedDb.crmProjects)) {
    cachedDb.crmProjects = [];
  }
  return cachedDb;
}

export function writeDb(next: DatabaseSchema): void {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(next, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
  cachedDb = next;
}

export function resetDbFromSeed(): DatabaseSchema {
  const fresh = createInitialDb();
  writeDb(fresh);
  return fresh;
}

export const COMPANY_PROFILE = {
  brandName: 'W[IMPRESSION]',
  companyName: 'WIMPRESSION Technologies',
  tagline: 'TECHNOLOGIES SIMPLIFIED.',
  positioning: 'A Multidisciplinary Creative, Production & Technology Studio.',
  philosophy: 'CREATE. PRODUCE. DIGITISE. GROW.',
  foundedYear: 2014,
  address: 'Sideeq Colony, Model Town A Road, Baramulla / Sopore, Jammu and Kashmir',
  phone: '+91 8951038815',
  phoneHref: 'tel:+918951038815',
  whatsappNumber: '918951038815',
  email: 'info@wimpression.in',
  website: 'https://www.wimpression.in/',
  instagram: 'https://instagram.com/wimpresson.in',
  linkedin: 'https://www.linkedin.com/company/w-impression',
  googleReviewsUrl: 'https://g.page/r/CS3EUKM_dG0dEBM/review',
  mapCoordinates: {
    lat: 34.26732490957713,
    lng: 74.45523786038369,
  },
  verifiedWorkingProcess: [
    'Enquiry',
    'Quotation',
    'Design',
    'Your approval',
    'Delivery',
  ],
} as const;
