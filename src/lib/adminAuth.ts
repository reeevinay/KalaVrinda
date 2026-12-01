import crypto from 'crypto';
import { NextRequest } from 'next/server';

export function isAdminEnabled(): boolean {
  return process.env.ENABLE_ADMIN === 'true';
}

export function isAdminAuthorized(request: NextRequest): boolean {
  if (!isAdminEnabled()) {
    return false;
  }

  const isProd = process.env.NODE_ENV === 'production';
  const configured = (process.env.ADMIN_PASSWORD || '').trim();

  // Fail closed in production if ADMIN_PASSWORD is missing or too short
  if (isProd && configured.length < 8) {
    return false;
  }

  const expected = configured || 'kalavrinda-admin-108';
  const provided = (
    request.headers.get('x-admin-password') ||
    request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
    ''
  ).trim();

  if (!provided) {
    return false;
  }

  // Constant-time comparison via SHA-256 digests so password length never leaks
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  const providedDigest = crypto.createHash('sha256').update(provided).digest();

  return crypto.timingSafeEqual(expectedDigest, providedDigest);
}
