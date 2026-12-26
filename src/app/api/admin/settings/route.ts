import { revalidatePath } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { getAllSiteSettingsMap } from '@/lib/admin/queries'
import { parseJsonSafe, settingsUpdateSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const map = await getAllSiteSettingsMap()
    return NextResponse.json({
      settings: {
        site_name: map.site_name || 'GoldCalculator.us.com',
        site_tagline: map.site_tagline || '',
        site_logo_url: map.site_logo_url || '/logo.webp',
        site_favicon_url: map.site_favicon_url || '/favicon.ico',
        contact_email: map.contact_email || '',
        default_meta_title: map.default_meta_title || '',
        default_meta_description: map.default_meta_description || '',
        default_og_image: map.default_og_image || '/gold-bullion.webp',
        default_robots_index: map.default_robots_index !== '0',
        default_robots_follow: map.default_robots_follow !== '0',
        sitemap_auto_update: map.sitemap_auto_update !== '0',
        gsc_verification: map.gsc_verification || '',
        bing_verification: map.bing_verification || '',
        ga4_measurement_id: map.ga4_measurement_id || '',
        social_links: parseJsonSafe(map.social_links_json, {
          facebook: '',
          twitter: '',
          instagram: '',
          linkedin: '',
          youtube: '',
          pinterest: '',
        }),
      },
    })
  } catch (err) {
    return apiError(err, 'Failed to load site settings.')
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = settingsUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid settings.' },
        { status: 400 },
      )
    }

    const d = parsed.data
    const entries: Array<[string, string]> = [
      ['site_name', d.site_name],
      ['site_tagline', d.site_tagline],
      ['site_logo_url', d.site_logo_url],
      ['site_favicon_url', d.site_favicon_url],
      ['contact_email', d.contact_email],
      ['default_meta_title', d.default_meta_title],
      ['default_meta_description', d.default_meta_description],
      ['default_og_image', d.default_og_image],
      ['default_robots_index', d.default_robots_index ? '1' : '0'],
      ['default_robots_follow', d.default_robots_follow ? '1' : '0'],
      ['sitemap_auto_update', d.sitemap_auto_update ? '1' : '0'],
      ['gsc_verification', d.gsc_verification],
      ['bing_verification', d.bing_verification],
      ['ga4_measurement_id', d.ga4_measurement_id],
      ['social_links_json', JSON.stringify(d.social_links ?? {})],
    ]

    const pool = getDbPool()
    for (const [key, value] of entries) {
      await pool.execute(
        `INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, value],
      )
    }

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'settings_update',
      entityType: 'settings',
      entityId: 'global',
      summary: 'Updated global website and default SEO settings.',
    })

    revalidatePath('/')
    revalidatePath('/sitemap.xml')
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to save site settings.')
  }
}
