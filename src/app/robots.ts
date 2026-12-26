import type { MetadataRoute } from 'next'
import type { RowDataPacket } from 'mysql2/promise'
import { getDbPool } from '@/lib/db'
import { parseJsonSafe } from '@/lib/admin/validation'
import { PREFERRED_HOST, SITE_URL } from '@/lib/seo'

export const dynamic = 'force-dynamic'

const MANDATORY_DISALLOW = ['/api/', '/admin/']

export default async function robots(): Promise<MetadataRoute.Robots> {
  const customDisallow: string[] = []

  try {
    if (process.env.DATABASE_URL?.trim()) {
      const pool = getDbPool()
      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT setting_value FROM site_settings WHERE setting_key = 'robots_disallow_paths_json' LIMIT 1",
      )
      if (rows[0]?.setting_value) {
        const parsed = parseJsonSafe<unknown[]>(String(rows[0].setting_value), [])
        for (const item of parsed) {
          if (typeof item !== 'string') continue
          const trimmed = item.trim()
          if (!trimmed) continue
          const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
          if (!MANDATORY_DISALLOW.includes(path) && !customDisallow.includes(path)) {
            customDisallow.push(path)
          }
        }
      }
    }
  } catch {
    // Graceful fallback to mandatory rules if DB is unreachable
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [...MANDATORY_DISALLOW, ...customDisallow],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: PREFERRED_HOST,
  }
}
