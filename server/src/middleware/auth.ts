import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

export const SESSION_COOKIE_NAME = 'wimp_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

interface SessionPayload {
  email: string;
  role: 'admin';
  exp: number;
}

function signPayload(data: string): string {
  return crypto
    .createHmac('sha256', env.sessionSecret)
    .update(data)
    .digest('base64url');
}

export function createAdminSessionToken(email: string): string {
  const payload: SessionPayload = {
    email,
    role: 'admin',
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifyAdminSessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, providedSig] = token.split('.');
  if (!encoded || !providedSig) return null;

  const expectedSig = signPayload(encoded);
  const a = Buffer.from(providedSig, 'utf-8');
  const b = Buffer.from(expectedSig, 'utf-8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as SessionPayload;
    if (parsed.role !== 'admin' || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const normEmail = email.trim().toLowerCase();
  const emailBuf = Buffer.from(normEmail, 'utf-8');
  const expectedEmailBuf = Buffer.from(env.adminEmail, 'utf-8');
  const emailMatch =
    emailBuf.length === expectedEmailBuf.length &&
    crypto.timingSafeEqual(emailBuf, expectedEmailBuf);

  const passHash = crypto.createHash('sha256').update(password).digest();
  const expectedPassHash = crypto.createHash('sha256').update(env.adminPassword).digest();
  const passMatch = crypto.timingSafeEqual(passHash, expectedPassHash);

  return emailMatch && passMatch;
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = verifyAdminSessionToken(token);
  if (!session) {
    res.status(401).json({
      error: 'Unauthorised. Administrator authentication required.',
    });
    return;
  }
  (req as Request & { admin?: SessionPayload }).admin = session;
  next();
}
