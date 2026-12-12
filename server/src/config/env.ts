import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

dotenv.config({ path: path.join(projectRoot, '.env') });

const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  sessionSecret: process.env.SESSION_SECRET || runtimeFallbackSecret,
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@wimpression.in').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'WimpressionAdmin#2026',
  isDefaultAdminPassword: !process.env.ADMIN_PASSWORD,
  crmProvider: (process.env.CRM_PROVIDER || 'mock').toLowerCase() === 'rest' ? 'rest' : 'mock',
  crmApiBaseUrl: (process.env.CRM_API_BASE_URL || '').trim(),
  crmApiKey: (process.env.CRM_API_KEY || '').trim(),
  crmAuthHeader: (process.env.CRM_AUTH_HEADER || 'X-API-Key').trim(),
  crmTimeoutMs: Number(process.env.CRM_TIMEOUT_MS || 8000),
  orderShowPaymentAmounts: process.env.ORDER_SHOW_PAYMENT_AMOUNTS === 'true',
  orderRateLimitMaxAttempts: Math.max(2, Number(process.env.ORDER_RATE_LIMIT_MAX_ATTEMPTS || 5)),
  orderRateLimitWindowMinutes: Math.max(1, Number(process.env.ORDER_RATE_LIMIT_WINDOW_MINUTES || 15)),
  paths: {
    projectRoot,
    serverRoot: path.resolve(__dirname, '../..'),
    dataDir: path.resolve(__dirname, '../../src/data'),
    uploadsDir: path.resolve(__dirname, '../../uploads'),
    clientDistDir: path.resolve(projectRoot, 'client/dist'),
  },
} as const;
