import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const adminEnabled = process.env.ENABLE_ADMIN === 'true';
  const adminOnlyMode = process.env.ADMIN_ONLY_MODE === 'true';

  // Block /admin and /api/admin/* completely when ENABLE_ADMIN !== 'true'
  if (pathname.startsWith('/api/admin')) {
    if (!adminEnabled) {
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }
    const res = NextResponse.next();
    res.headers.set('Cache-Control', 'no-store');
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }

  if (pathname.startsWith('/admin')) {
    if (!adminEnabled) {
      return NextResponse.rewrite(new URL('/_not-found', request.url), { status: 404 });
    }
    const res = NextResponse.next();
    res.headers.set('Cache-Control', 'no-store');
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return res;
  }

  // Dedicated admin deployment: optionally redirect root / straight to /admin
  if (pathname === '/' && adminEnabled && adminOnlyMode) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/admin/:path*', '/api/admin/:path*'],
};
