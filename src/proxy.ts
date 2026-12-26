import { NextResponse, type NextRequest } from 'next/server'

const PREFERRED_HOST = 'goldscalculator.us.com'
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
  // Never infer HTTP from request.nextUrl.protocol behind a reverse proxy
  // (internal hops to `next start` are HTTP even for HTTPS clients).
  return false
}

function normalizePathname(pathname: string): string {
  const mapped = LEGACY_PATH_MAP[pathname]
  if (mapped) return mapped
  if (pathname === '/' || pathname.endsWith('/')) return pathname
  if (FILE_EXTENSION_PATTERN.test(pathname)) return pathname
  return `${pathname}/`
}

export function proxy(request: NextRequest) {
  const host = getRequestHost(request)

  // Skip local dev and preview/staging hosts (e.g. *.hostingersite.com)
  if (!MANAGED_HOSTS.has(host)) {
    return NextResponse.next()
  }

  const originalPath = request.nextUrl.pathname
  const normalizedPath = normalizePathname(originalPath)

  const needsRedirect =
    isClientHttp(request) ||
    host !== PREFERRED_HOST ||
    normalizedPath !== originalPath

  if (!needsRedirect) {
    return NextResponse.next()
  }

  const destination = new URL(
    `https://${PREFERRED_HOST}${normalizedPath}${request.nextUrl.search}`,
  )
  return NextResponse.redirect(destination, 301)
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon\\.ico|.*\\.(?:webp|jpg|jpeg|png|svg|ico|css|js|woff2?)$).*)',
  ],
}
