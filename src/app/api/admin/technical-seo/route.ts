import { revalidatePath } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import sitemap from '@/app/sitemap'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { getAllSiteSettingsMap } from '@/lib/admin/queries'
import { parseJsonSafe, technicalSeoSettingsSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'
import { PREFERRED_HOST, SITE_URL } from '@/lib/seo'

const MANDATORY_DISALLOW = ['/api/', '/admin/'] as const

function normalizeDisallowPaths(paths: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of paths) {
    const trimmed = raw.trim()
    if (!trimmed) continue
    const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
    if (MANDATORY_DISALLOW.includes(normalized as (typeof MANDATORY_DISALLOW)[number])) continue
    if (seen.has(normalized)) continue
    seen.add(normalized)
    out.push(normalized)
  }
  return out
}

function buildRobotsPreview(customPaths: string[]): string {
  const allDisallow = [...MANDATORY_DISALLOW, ...customPaths]
  const lines = ['User-Agent: *', 'Allow: /', ...allDisallow.map((p) => `Disallow: ${p}`)]
  lines.push('', `Host: ${PREFERRED_HOST}`, `Sitemap: ${SITE_URL}/sitemap.xml`)
  return lines.join('\n')
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const map = await getAllSiteSettingsMap()
    const customDisallow = normalizeDisallowPaths(
      parseJsonSafe<string[]>(map.robots_disallow_paths_json, []),
    )
    const sitemapAutoUpdate = map.sitemap_auto_update !== '0'

    const sitemapEntries = await sitemap().catch(() => [])
    const urls = sitemapEntries.map((entry) => ({
      url: entry.url,
      priority: entry.priority ?? 0.7,
      changeFrequency: entry.changeFrequency ?? 'weekly',
      lastModified: entry.lastModified
        ? new Date(entry.lastModified).toISOString()
        : null,
    }))

    return NextResponse.json({
      mandatoryDisallow: MANDATORY_DISALLOW,
      robotsDisallowPaths: customDisallow,
      sitemapAutoUpdate,
      robotsTxtPreview: buildRobotsPreview(customDisallow),
      sitemapUrl: `${SITE_URL}/sitemap.xml`,
      robotsUrl: `${SITE_URL}/robots.txt`,
      sitemapUrls: urls,
    })
  } catch (err) {
    return apiError(err, 'Failed to load technical SEO configuration.')
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = technicalSeoSettingsSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid technical SEO settings.' },
        { status: 400 },
      )
    }

    const customPaths = normalizeDisallowPaths(parsed.data.robotsDisallowPaths)
    const pool = getDbPool()

    await pool.execute(
      `INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      ['robots_disallow_paths_json', JSON.stringify(customPaths)],
    )
    await pool.execute(
      `INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      ['sitemap_auto_update', parsed.data.sitemapAutoUpdate ? '1' : '0'],
    )

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'technical_seo_update',
      entityType: 'settings',
      entityId: 'technical-seo',
      summary: `Updated robots.txt (${customPaths.length} custom disallow rules) and sitemap settings.`,
    })

    revalidatePath('/robots.txt')
    revalidatePath('/sitemap.xml')

    return NextResponse.json({
      ok: true,
      robotsDisallowPaths: customPaths,
      sitemapAutoUpdate: parsed.data.sitemapAutoUpdate,
      robotsTxtPreview: buildRobotsPreview(customPaths),
    })
  } catch (err) {
    return apiError(err, 'Failed to save technical SEO settings.')
  }
}
