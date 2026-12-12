export type ServiceStatus = 'Active' | 'Inactive';
export type EngagementModel =
  | 'Managed Monthly Consultation Retainer'
  | 'Structured Project';
export type EnquiryStatus = 'New' | 'In Review' | 'Quoted' | 'Archived';
export type OrderStatus = 'Received' | 'In Production' | 'Ready' | 'Delivered';

export interface CompanyProfile {
  brandName: string;
  companyName: string;
  tagline: string;
  positioning: string;
  philosophy: string;
  foundedYear: number;
  address: string;
  phone: string;
  phoneHref: string;
  whatsappNumber: string;
  email: string;
  website: string;
  instagram: string;
  linkedin: string;
  googleReviewsUrl: string;
  mapCoordinates: {
    lat: number;
    lng: number;
  };
  verifiedWorkingProcess: string[];
}

export interface Category {
  id: string;
  order: number;
  excelCode: string;
  name: string;
  slug: string;
  description: string;
  publicVisible: boolean;
  serviceCount?: number;
  subcategories?: string[];
}

export interface ServiceItem {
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

export interface PortfolioProject {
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

export interface CustomerSafeOrder {
  orderNumber: string;
  orderDate: string;
  servicesOrdered: string[];
  status: OrderStatus;
  expectedDeliveryDate: string;
  paymentVisible: boolean;
  amountPaid?: string;
  amountDue?: string;
  isSampleDemo: boolean;
}

export interface OrderConfig {
  modeLabel: string;
  liveConnectionActive: boolean;
  secondaryVerification: 'phone' | 'email';
  showPaymentAmounts: boolean;
  demoHelperVisible: boolean;
  sampleTestOrders: Array<{
    orderNumber: string;
    phoneNumber: string;
    label: string;
  }>;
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
  attachment: {
    originalName: string;
    storedName: string;
    mimeType: string;
    sizeBytes: number;
  } | null;
  status: EnquiryStatus;
  staffNotes: string;
  createdAt: string;
}

export interface SampleOrderAdmin {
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

export interface CrmSettings {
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

export interface CrmIntegrationStatus {
  provider: 'mock' | 'rest';
  modeLabel: string;
  liveConnectionActive: boolean;
  crmName: string;
  hasBaseUrlConfigured: boolean;
  hasApiKeyConfigured: boolean;
  secondaryVerification: 'phone' | 'email';
  showPaymentAmounts: boolean;
}
