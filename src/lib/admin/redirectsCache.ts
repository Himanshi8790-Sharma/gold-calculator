import type { RowDataPacket } from 'mysql2/promise'
import { getDbPool } from '@/lib/db'

export interface CachedRedirectRule {
  targetUrl: string
  statusCode: 301 | 308
}

interface RedirectCacheState {
  rules: Map<string, CachedRedirectRule>
  expiresAt: number
}

const CACHE_TTL_MS = 30_000

declare global {
  var __goldCalcRedirectsCache: RedirectCacheState | undefined
}

function normalizeLookupKey(pathname: string): string {
  const clean = pathname.split('?')[0].split('#')[0].trim().replace(/\/{2,}/g, '/')
  if (!clean || clean === '/') return '/'
  const withLead = clean.startsWith('/') ? clean : `/${clean}`
  return withLead.replace(/\/+$/, '') || '/'
}

export function invalidateRedirectsCache(): void {
  globalThis.__goldCalcRedirectsCache = undefined
}

export async function resolveDynamicRedirect(
  pathname: string,
): Promise<CachedRedirectRule | null> {
  if (!process.env.DATABASE_URL?.trim()) return null

  const now = Date.now()
  let cache = globalThis.__goldCalcRedirectsCache

  if (!cache || cache.expiresAt < now) {
    try {
      const pool = getDbPool()
      const [rows] = await pool.query<RowDataPacket[]>(
        'SELECT source_path, target_url, status_code FROM redirects WHERE is_active = 1',
      )
      const rules = new Map<string, CachedRedirectRule>()
      for (const r of rows) {
        const key = normalizeLookupKey(String(r.source_path))
        const targetUrl = String(r.target_url || '').trim()
        if (!key || !targetUrl) continue
        rules.set(key, {
          targetUrl,
          statusCode: Number(r.status_code) === 308 ? 308 : 301,
        })
      }
      cache = { rules, expiresAt: now + CACHE_TTL_MS }
      globalThis.__goldCalcRedirectsCache = cache
    } catch {
      // Cache empty map briefly on DB errors/missing table so live site stays fast & healthy
      cache = { rules: new Map(), expiresAt: now + 10_000 }
      globalThis.__goldCalcRedirectsCache = cache
      return null
    }
  }

  return cache.rules.get(normalizeLookupKey(pathname)) ?? null
}
