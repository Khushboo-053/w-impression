import { env } from '../config/env.js';
import { OrderStatus, readDb } from '../data/store.js';
import { normalizePhone } from '../utils/slugify.js';

export interface CustomerSafeOrderView {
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

export interface OrderLookupResult {
  matched: boolean;
  order?: CustomerSafeOrderView;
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

export interface CrmAdapter {
  lookupOrder(orderNumber: string, phoneNumber: string): Promise<OrderLookupResult>;
  getIntegrationStatus(): CrmIntegrationStatus;
}

/**
 * Demonstration adapter reading clearly marked sample orders from the local store.
 * Internal notes, staff names, and raw phone records are strictly stripped before returning.
 */
class MockCrmAdapter implements CrmAdapter {
  async lookupOrder(orderNumber: string, phoneNumber: string): Promise<OrderLookupResult> {
    const db = readDb();
    const targetOrder = orderNumber.trim().toUpperCase();
    const targetPhone = normalizePhone(phoneNumber);

    if (!targetOrder || targetPhone.length < 7) {
      return { matched: false };
    }

    const match = db.sampleOrders.find(
      (ord) =>
        ord.orderNumber.trim().toUpperCase() === targetOrder &&
        normalizePhone(ord.registeredPhone) === targetPhone,
    );

    if (!match) {
      return { matched: false };
    }

    const showPayments = Boolean(db.crmSettings.showPaymentAmounts);

    const safeView: CustomerSafeOrderView = {
      orderNumber: match.orderNumber,
      orderDate: match.orderDate,
      servicesOrdered: [...match.servicesOrdered],
      status: match.status,
      expectedDeliveryDate: match.expectedDeliveryDate,
      paymentVisible: showPayments,
      ...(showPayments
        ? {
            amountPaid: match.amountPaid,
            amountDue: match.amountDue,
          }
        : {}),
      isSampleDemo: true,
    };

    return { matched: true, order: safeView };
  }

  getIntegrationStatus(): CrmIntegrationStatus {
    const db = readDb();
    return {
      provider: 'mock',
      modeLabel: 'Demonstration Mode (Sample Data Only)',
      liveConnectionActive: false,
      crmName: db.crmSettings.crmName,
      hasBaseUrlConfigured: Boolean(env.crmApiBaseUrl),
      hasApiKeyConfigured: Boolean(env.crmApiKey),
      secondaryVerification: db.crmSettings.secondaryVerification,
      showPaymentAmounts: db.crmSettings.showPaymentAmounts,
    };
  }
}

/**
 * Backend-only REST CRM adapter.
 * Activated only when CRM_PROVIDER=rest, CRM_API_BASE_URL, and CRM_API_KEY are set on the server.
 * Never exposes CRM credentials or unapproved internal CRM fields to frontend clients.
 */
class WebhookRestCrmAdapter implements CrmAdapter {
  async lookupOrder(orderNumber: string, phoneNumber: string): Promise<OrderLookupResult> {
    if (!env.crmApiBaseUrl || !env.crmApiKey) {
      throw new Error('CRM REST configuration is incomplete on the server.');
    }

    const db = readDb();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), env.crmTimeoutMs);

    try {
      const response = await fetch(`${env.crmApiBaseUrl.replace(/\/+$/, '')}/orders/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          [env.crmAuthHeader]: env.crmApiKey,
        },
        body: JSON.stringify({
          orderNumber: orderNumber.trim(),
          phoneNumber: normalizePhone(phoneNumber),
        }),
        signal: controller.signal,
      });

      if (response.status === 404) {
        return { matched: false };
      }

      if (!response.ok) {
        throw new Error(`Upstream CRM responded with status ${response.status}`);
      }

      const payload = (await response.json()) as {
        matched?: boolean;
        order?: {
          orderNumber: string;
          orderDate: string;
          servicesOrdered: string[];
          status: OrderStatus;
          expectedDeliveryDate: string;
          amountPaid?: string;
          amountDue?: string;
        };
      };

      if (!payload.matched || !payload.order) {
        return { matched: false };
      }

      const showPayments = Boolean(db.crmSettings.showPaymentAmounts);
      return {
        matched: true,
        order: {
          orderNumber: payload.order.orderNumber,
          orderDate: payload.order.orderDate,
          servicesOrdered: Array.isArray(payload.order.servicesOrdered)
            ? payload.order.servicesOrdered
            : [],
          status: payload.order.status,
          expectedDeliveryDate: payload.order.expectedDeliveryDate,
          paymentVisible: showPayments,
          ...(showPayments
            ? {
                amountPaid: payload.order.amountPaid,
                amountDue: payload.order.amountDue,
              }
            : {}),
          isSampleDemo: false,
        },
      };
    } finally {
      clearTimeout(timer);
    }
  }

  getIntegrationStatus(): CrmIntegrationStatus {
    const db = readDb();
    const ready = Boolean(env.crmApiBaseUrl && env.crmApiKey);
    return {
      provider: 'rest',
      modeLabel: ready ? 'Live CRM REST Adapter' : 'REST Adapter Pending Credentials',
      liveConnectionActive: ready,
      crmName: db.crmSettings.crmName,
      hasBaseUrlConfigured: Boolean(env.crmApiBaseUrl),
      hasApiKeyConfigured: Boolean(env.crmApiKey),
      secondaryVerification: db.crmSettings.secondaryVerification,
      showPaymentAmounts: db.crmSettings.showPaymentAmounts,
    };
  }
}

export function getCrmAdapter(): CrmAdapter {
  if (env.crmProvider === 'rest' && env.crmApiBaseUrl && env.crmApiKey) {
    return new WebhookRestCrmAdapter();
  }
  return new MockCrmAdapter();
}
