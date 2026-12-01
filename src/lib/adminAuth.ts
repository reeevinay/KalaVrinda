import { NextRequest } from 'next/server';

export function isAdminAuthorized(request: NextRequest): boolean {
  const expected = (process.env.ADMIN_PASSWORD || 'kalavrinda-admin-108').trim();
  const provided =
    request.headers.get('x-admin-password') ||
    request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
    '';

  return provided.trim() === expected;
}
