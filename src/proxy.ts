import { NextResponse, type NextRequest } from 'next/server'
import { resolveDynamicRedirect } from '@/lib/admin/redirectsCache'

const PREFERRED_HOST = 'goldscalculator.us.com'
const SESSION_COOKIE_NAME = 'gc_admin_session'

const MANAGED_HOSTS = new Set([
  'goldscalculator.us.com',
  'www.goldscalculator.us.com',
  'goldcalculator.us.com',
  'www.goldcalculator.us.com',
])

const LEGACY_PATH_MAP: Record<string, string> = {
  '/contact': '/contact-us/',
  '/contact/': '/contact-us/',
  '/terms': '/terms-conditions/',
  '/terms/': '/terms-conditions/',
}

const FILE_EXTENSION_PATTERN = /\.[a-z0-9]+$/i

function getRequestHost(request: NextRequest): string {
  const rawHost =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? ''
  return rawHost.split(',')[0].trim().toLowerCase().replace(/:\d+$/, '')
}

function isClientHttp(request: NextRequest): boolean {
  const forwardedProto = request.headers.get('x-forwarded-proto')
  if (forwardedProto) {
    return forwardedProto.split(',')[0].trim().toLowerCase() === 'http'
  }
  const cfVisitor = request.headers.get('cf-visitor')
  if (cfVisitor) {
    return /"scheme"\s*:\s*"http"/i.test(cfVisitor)
  }
  return false
}

function normalizePathname(pathname: string): string {
  const mapped = LEGACY_PATH_MAP[pathname]
  if (mapped) return mapped
  if (pathname === '/' || pathname.endsWith('/')) return pathname
  if (FILE_EXTENSION_PATTERN.test(pathname)) return pathname
  return `${pathname}/`
}

export async function proxy(request: NextRequest) {
  const host = getRequestHost(request)
  const originalPath = request.nextUrl.pathname

  // Canonical HTTPS non-WWW 301 redirect for managed production hosts
  if (MANAGED_HOSTS.has(host)) {
    const normalizedPath = normalizePathname(originalPath)
    const needsRedirect =
      isClientHttp(request) ||
      host !== PREFERRED_HOST ||
      normalizedPath !== originalPath

    if (needsRedirect) {
      const destination = new URL(
        `https://${PREFERRED_HOST}${normalizedPath}${request.nextUrl.search}`,
      )
      return NextResponse.redirect(destination, 301)
    }
  }

  // Protect /admin routes (full DB session validation also happens in every page & API)
  const isAdminRoute = originalPath === '/admin' || originalPath.startsWith('/admin/')
  const isLoginRoute =
    originalPath === '/admin/login' || originalPath === '/admin/login/'

  if (isAdminRoute) {
    const hasSessionCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value)
    if (!isLoginRoute && !hasSessionCookie) {
      const loginUrl = new URL('/admin/login/', request.url)
      return NextResponse.redirect(loginUrl)
    }
    const response = NextResponse.next()
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
    return response
  }

  // Execute dynamic admin-managed 301/308 redirects (cached in-memory for 30s)
  const dynamicRule = await resolveDynamicRedirect(originalPath)
  if (dynamicRule) {
    const destination = /^https?:\/\//i.test(dynamicRule.targetUrl)
      ? new URL(dynamicRule.targetUrl)
      : new URL(dynamicRule.targetUrl, request.url)
    if (
      destination.pathname.replace(/\/+$/, '') !== originalPath.replace(/\/+$/, '') ||
      destination.host !== request.nextUrl.host
    ) {
      return NextResponse.redirect(destination, dynamicRule.statusCode)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/|favicon\\.ico|.*\\.(?:webp|jpg|jpeg|png|svg|ico|css|js|woff2?)$).*)',
  ],
}
