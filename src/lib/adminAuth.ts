import { NextRequest } from 'next/server';
import { safeTimingEqual } from './security';

export function isAdminEnabled(): boolean {
  if (process.env.ENABLE_ADMIN === 'false') return false;
  if (process.env.NODE_ENV === 'production') {
    return Boolean((process.env.ADMIN_PASSWORD || '').trim());
  }
  return true;
}

export function isAdminAuthorized(request: NextRequest): boolean {
  const expected = (process.env.ADMIN_PASSWORD || 'kalavrinda-admin-108').trim();
  const provided =
    request.headers.get('x-admin-password') ||
    request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
    '';

  return safeTimingEqual(provided.trim(), expected);
}
