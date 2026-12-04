import { NextResponse } from 'next/server';

const ADMIN_HOSTS = new Set(['admin.pingwins.io', 'admin.localhost']);
const ADMIN_SUBPATHS = new Set([
  '/users',
  '/orders',
  '/certificates',
  '/stickers',
  '/galleries',
  '/analytics',
]);

function isAdminHostname(hostHeader = '') {
  const hostname = hostHeader.split(':')[0].toLowerCase().trim();
  if (!hostname) return false;
  return ADMIN_HOSTS.has(hostname) || hostname.startsWith('admin.');
}

export function proxy(request) {
  const host =
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    '';

  if (!isAdminHostname(host)) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return NextResponse.next();
  }

  if (pathname === '/' || pathname === '') {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = '/admin';
    return NextResponse.rewrite(rewriteUrl);
  }

  if (ADMIN_SUBPATHS.has(pathname)) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/admin${pathname}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = `/admin${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
  return NextResponse.rewrite(rewriteUrl);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|images/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)',
  ],
};
