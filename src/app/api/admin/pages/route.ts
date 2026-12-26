import { NextResponse, type NextRequest } from 'next/server'
import type { RowDataPacket } from 'mysql2/promise'
import { apiError, requireAdminApi } from '@/lib/admin/auth'
import { parseJsonSafe } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const pool = getDbPool()
    const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT
        p.id, p.page_key, p.title, p.route_path, p.hero_label, p.hero_heading,
        p.hero_description, p.sections_json, p.status, p.updated_at,
        s.meta_title, s.meta_description, s.robots_index, s.include_in_sitemap
      FROM cms_pages p
      LEFT JOIN page_seo s ON s.entity_type = 'page' AND s.entity_key = p.route_path
      ORDER BY p.id ASC
    `)
    return NextResponse.json({
      items: rows.map((r) => ({
        id: Number(r.id),
        pageKey: String(r.page_key),
        title: String(r.title),
        routePath: String(r.route_path),
        heroLabel: String(r.hero_label || ''),
        heroHeading: String(r.hero_heading || ''),
        heroDescription: String(r.hero_description || ''),
        sections: parseJsonSafe<Array<{ key: string; heading: string; body: string }>>(
          r.sections_json,
          [],
        ),
        status: String(r.status),
        metaTitle: String(r.meta_title || ''),
        metaDescription: String(r.meta_description || ''),
        robotsIndex: r.robots_index == null ? true : Boolean(r.robots_index),
        includeInSitemap: r.include_in_sitemap == null ? true : Boolean(r.include_in_sitemap),
        updatedAt: new Date(r.updated_at).toISOString(),
      })),
    })
  } catch (err) {
    return apiError(err, 'Failed to load pages.')
  }
}
