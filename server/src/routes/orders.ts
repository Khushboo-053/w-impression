import { Router } from 'express';
import { getCrmAdapter } from '../adapters/crmAdapter.js';
import { readDb } from '../data/store.js';
import { orderRateLimiter } from '../middleware/rateLimit.js';
import { normalizePhone } from '../utils/slugify.js';

export const ordersRouter = Router();

ordersRouter.get('/config', (_req, res) => {
  const adapter = getCrmAdapter();
  const status = adapter.getIntegrationStatus();

  // Strictly expose ONLY non-secret public display flags (never API keys or URLs)
  res.json({
    modeLabel: status.modeLabel,
    liveConnectionActive: status.liveConnectionActive,
    secondaryVerification: status.secondaryVerification,
    showPaymentAmounts: status.showPaymentAmounts,
    demoHelperVisible: !status.liveConnectionActive,
    sampleTestOrders: !status.liveConnectionActive
      ? [
          {
            orderNumber: 'WIMP-2026-1001',
            phoneNumber: '9876543210',
            label: 'Sample Order — In Production',
          },
          {
            orderNumber: 'WIMP-2026-1002',
            phoneNumber: '9123456789',
            label: 'Sample Order — Ready',
          },
          {
            orderNumber: 'WIMP-2026-1003',
            phoneNumber: '9988776655',
            label: 'Sample Order — Delivered',
          },
        ]
      : [],
  });
});

ordersRouter.post('/lookup', async (req, res) => {
  const { orderNumber, phoneNumber } = (req.body || {}) as {
    orderNumber?: string;
    phoneNumber?: string;
  };

  const cleanOrder = String(orderNumber || '').trim();
  const cleanPhone = normalizePhone(String(phoneNumber || ''));

  if (!cleanOrder || cleanPhone.length < 7) {
    res.status(400).json({
      error: 'Please enter both your Order Number and Registered Phone Number.',
    });
    return;
  }

  const db = readDb();
  const maxAttempts = db.crmSettings.rateLimitMaxAttempts || 5;
  const windowMinutes = db.crmSettings.rateLimitWindowMinutes || 15;

  const clientIp =
    (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ||
    req.ip ||
    'unknown';
  const rateKey = `${clientIp}:${cleanOrder.toUpperCase()}`;

  const blockCheck = orderRateLimiter.checkBlocked(rateKey, windowMinutes);
  if (blockCheck.blocked) {
    res.status(429).json({
      error:
        'Too many unsuccessful order lookup attempts. For your privacy, please wait before trying again.',
      retryAfterSeconds: blockCheck.retryAfterSeconds,
    });
    return;
  }

  try {
    const adapter = getCrmAdapter();
    const result = await adapter.lookupOrder(cleanOrder, cleanPhone);

    if (!result.matched || !result.order) {
      const failure = orderRateLimiter.recordFailure(rateKey, maxAttempts, windowMinutes);
      if (failure.locked) {
        res.status(429).json({
          error:
            'Too many unsuccessful attempts. Order verification has been temporarily paused to protect customer privacy.',
          retryAfterSeconds: failure.retryAfterSeconds,
        });
        return;
      }

      // Generic error without revealing whether the order number exists
      res.status(404).json({
        error:
          'We could not find an order matching those details. Please check your Order Number and Registered Phone Number and try again.',
      });
      return;
    }

    orderRateLimiter.clearSuccess(rateKey);
    res.json({
      matched: true,
      order: result.order,
    });
  } catch {
    res.status(503).json({
      error:
        'Order verification is temporarily unavailable. Please try again shortly or contact WIMPRESSION support.',
    });
  }
});
