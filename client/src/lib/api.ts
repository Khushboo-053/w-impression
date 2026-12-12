import {
  FALLBACK_CATEGORIES,
  FALLBACK_COMPANY,
  FALLBACK_SERVICES,
} from '../data/catalogueFallback';
import type {
  Category,
  CompanyProfile,
  CrmIntegrationStatus,
  CrmProjectRecord,
  CrmSettings,
  CustomerSafeOrder,
  EnquiryRecord,
  OrderConfig,
  PortfolioProject,
  SampleOrderAdmin,
  ServiceItem,
} from '../types';

export class ApiError extends Error {
  status: number;
  data?: Record<string, unknown>;

  constructor(message: string, status: number, data?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

const API_BASE = String(import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(apiUrl(url), {
    credentials: 'include',
    ...options,
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? ((await res.json()) as Record<string, unknown>) : {};

  if (!res.ok) {
    throw new ApiError(
      String(data.error || `Request failed with status ${res.status}`),
      res.status,
      data,
    );
  }

  if (!isJson) {
    throw new ApiError('Unexpected non-JSON response from server.', 502);
  }

  return data as T;
}

export const api = {
  getCompany: async () => {
    try {
      return await request<{
        company: CompanyProfile;
        stats: { activeServices: number; categories: number; foundedYear: number };
      }>('/api/company');
    } catch {
      return {
        company: FALLBACK_COMPANY,
        stats: {
          activeServices: FALLBACK_SERVICES.length,
          categories: FALLBACK_CATEGORIES.length,
          foundedYear: FALLBACK_COMPANY.foundedYear,
        },
      };
    }
  },

  getCategories: async () => {
    try {
      const res = await request<{ categories: Category[] }>('/api/categories');
      if (Array.isArray(res.categories)) return res;
      return { categories: FALLBACK_CATEGORIES };
    } catch {
      return { categories: FALLBACK_CATEGORIES };
    }
  },

  getServices: async (params?: { category?: string; subcategory?: string; q?: string }) => {
    const sp = new URLSearchParams();
    if (params?.category) sp.set('category', params.category);
    if (params?.subcategory) sp.set('subcategory', params.subcategory);
    if (params?.q) sp.set('q', params.q);
    const qs = sp.toString();
    try {
      const res = await request<{ services: ServiceItem[]; total: number }>(
        `/api/services${qs ? `?${qs}` : ''}`,
      );
      if (Array.isArray(res.services)) return res;
      return { services: FALLBACK_SERVICES, total: FALLBACK_SERVICES.length };
    } catch {
      return { services: FALLBACK_SERVICES, total: FALLBACK_SERVICES.length };
    }
  },

  getServiceBySlug: async (slug: string) => {
    try {
      return await request<{
        service: ServiceItem;
        category: Category | null;
        relatedServices: ServiceItem[];
      }>(`/api/services/${encodeURIComponent(slug)}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        throw err;
      }
      const service = FALLBACK_SERVICES.find((s) => s.slug === slug);
      if (!service) {
        throw new ApiError('Service not found.', 404);
      }
      const category =
        FALLBACK_CATEGORIES.find((c) => c.id === service.categoryId) || null;
      const relatedServices = FALLBACK_SERVICES.filter(
        (s) => s.id !== service.id && s.categoryId === service.categoryId,
      ).slice(0, 6);
      return { service, category, relatedServices };
    }
  },

  getPortfolio: async () => {
    try {
      return await request<{ projects: PortfolioProject[] }>('/api/portfolio');
    } catch {
      return { projects: [] };
    }
  },

  getCrmProjects: async () => {
    try {
      return await request<{ projects: CrmProjectRecord[] }>('/api/crm-projects');
    } catch {
      return { projects: [] };
    }
  },

  submitEnquiry: (formData: FormData) =>
    request<{ message: string; referenceCode: string; createdAt: string }>(
      '/api/enquiries',
      {
        method: 'POST',
        body: formData,
      },
    ),

  getOrderConfig: async (): Promise<OrderConfig> => {
    try {
      return await request<OrderConfig>('/api/orders/config');
    } catch {
      return {
        modeLabel: 'Static Preview (Backend API Server Required for Live/Demo Order Check)',
        liveConnectionActive: false,
        secondaryVerification: 'phone',
        showPaymentAmounts: false,
        demoHelperVisible: false,
        sampleTestOrders: [],
      };
    }
  },

  lookupOrder: (orderNumber: string, phoneNumber: string) =>
    request<{ matched: boolean; order: CustomerSafeOrder }>('/api/orders/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderNumber, phoneNumber }),
    }),

  admin: {
    me: () =>
      request<{
        authenticated: boolean;
        admin: { email: string };
        defaultPasswordWarning?: boolean;
      }>('/api/admin/me'),

    login: (email: string, password: string) =>
      request<{ authenticated: boolean; admin: { email: string } }>(
        '/api/admin/login',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        },
      ),

    logout: () =>
      request<{ authenticated: boolean }>('/api/admin/logout', {
        method: 'POST',
      }),

    getOverview: () =>
      request<{
        counts: Record<string, number>;
        crmStatus: CrmIntegrationStatus;
        crmSettings: CrmSettings;
      }>('/api/admin/overview'),

    getCategories: () => request<{ categories: Category[] }>('/api/admin/categories'),

    updateCategory: (id: string, payload: Partial<Category>) =>
      request<{ category: Category }>(`/api/admin/categories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),

    getServices: () =>
      request<{ services: ServiceItem[]; categories: Category[] }>(
        '/api/admin/services',
      ),

    createService: (payload: Partial<ServiceItem>) =>
      request<{ service: ServiceItem }>('/api/admin/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),

    updateService: (id: string, payload: Partial<ServiceItem>) =>
      request<{ service: ServiceItem }>(`/api/admin/services/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),

    deleteService: (id: string) =>
      request<{ deleted: string }>(`/api/admin/services/${id}`, {
        method: 'DELETE',
      }),

    getCrmProjects: () =>
      request<{ projects: CrmProjectRecord[] }>('/api/admin/crm-projects'),

    createCrmProject: (formData: FormData) =>
      request<{ project: CrmProjectRecord }>('/api/admin/crm-projects', {
        method: 'POST',
        body: formData,
      }),

    updateCrmProject: (id: string, payload: FormData | Partial<CrmProjectRecord>) => {
      if (payload instanceof FormData) {
        return request<{ project: CrmProjectRecord }>(`/api/admin/crm-projects/${id}`, {
          method: 'PATCH',
          body: payload,
        });
      }
      return request<{ project: CrmProjectRecord }>(`/api/admin/crm-projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    },

    deleteCrmProject: (id: string) =>
      request<{ deleted: string }>(`/api/admin/crm-projects/${id}`, {
        method: 'DELETE',
      }),

    getPortfolio: () =>
      request<{ projects: PortfolioProject[] }>('/api/admin/portfolio'),

    createPortfolio: (payload: Partial<PortfolioProject>) =>
      request<{ project: PortfolioProject }>('/api/admin/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),

    updatePortfolio: (id: string, payload: Partial<PortfolioProject>) =>
      request<{ project: PortfolioProject }>(`/api/admin/portfolio/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),

    deletePortfolio: (id: string) =>
      request<{ deleted: string }>(`/api/admin/portfolio/${id}`, {
        method: 'DELETE',
      }),

    getEnquiries: () =>
      request<{ enquiries: EnquiryRecord[] }>('/api/admin/enquiries'),

    updateEnquiry: (id: string, payload: { status?: string; staffNotes?: string }) =>
      request<{ enquiry: EnquiryRecord }>(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),

    getOrders: () =>
      request<{ orders: SampleOrderAdmin[]; crmStatus: CrmIntegrationStatus }>(
        '/api/admin/orders',
      ),

    createOrder: (payload: Partial<SampleOrderAdmin>) =>
      request<{ order: SampleOrderAdmin }>('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),

    updateOrder: (id: string, payload: Partial<SampleOrderAdmin>) =>
      request<{ order: SampleOrderAdmin }>(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),

    deleteOrder: (id: string) =>
      request<{ deleted: string }>(`/api/admin/orders/${id}`, {
        method: 'DELETE',
      }),

    updateCrmSettings: (payload: Partial<CrmSettings>) =>
      request<{ crmSettings: CrmSettings; crmStatus: CrmIntegrationStatus }>(
        '/api/admin/crm-settings',
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      ),
  },
};
