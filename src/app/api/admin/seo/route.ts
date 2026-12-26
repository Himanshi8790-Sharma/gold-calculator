import { revalidatePath } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import type { RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { seoUpdateSchema, validateOptionalJsonString } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const entityType = request.nextUrl.searchParams.get('entityType')
    const pool = getDbPool()
    const [rows] = await pool.execute<RowDataPacket[]>(
      entityType === 'page' || entityType === 'blog'
        ? 'SELECT * FROM page_seo WHERE entity_type = ? ORDER BY entity_key ASC'
        : 'SELECT * FROM page_seo ORDER BY entity_type ASC, entity_key ASC',
      entityType === 'page' || entityType === 'blog' ? [entityType] : [],
    )
    return NextResponse.json({
      items: rows.map((r) => ({
        id: Number(r.id),
        entityType: String(r.entity_type) as 'page' | 'blog',
        entityKey: String(r.entity_key),
        metaTitle: String(r.meta_title || ''),
        metaDescription: String(r.meta_description || ''),
        focusKeyword: String(r.focus_keyword || ''),
        canonicalUrl: String(r.canonical_url || ''),
        ogTitle: String(r.og_title || ''),
        ogDescription: String(r.og_description || ''),
        ogImage: String(r.og_image || ''),
        twitterTitle: String(r.twitter_title || ''),
        twitterDescription: String(r.twitter_description || ''),
        imageAlt: String(r.image_alt || ''),
        robotsIndex: Boolean(r.robots_index),
        robotsFollow: Boolean(r.robots_follow),
        includeInSitemap: Boolean(r.include_in_sitemap),
        sitemapPriority: Number(r.sitemap_priority ?? 0.7),
        sitemapChangefreq: String(r.sitemap_changefreq || 'weekly'),
        schemaJson: String(r.schema_json || ''),
        updatedAt: new Date(r.updated_at).toISOString(),
      })),
    })
  } catch (err) {
    return apiError(err, 'Failed to load SEO records.')
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = seoUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid SEO settings.' },
        { status: 400 },
      )
    }

    const d = parsed.data
    let schemaJson: string | null = null
    try {
      schemaJson = validateOptionalJsonString(d.schemaJson)
    } catch {
      return NextResponse.json({ error: 'Schema JSON must be valid JSON.' }, { status: 400 })
    }

    const pool = getDbPool()
    await pool.execute(
      `INSERT INTO page_seo (
        entity_type, entity_key, meta_title, meta_description, focus_keyword,
        canonical_url, og_title, og_description, og_image,
        twitter_title, twitter_description, image_alt,
        robots_index, robots_follow, include_in_sitemap,
        sitemap_priority, sitemap_changefreq, schema_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        meta_title = VALUES(meta_title),
        meta_description = VALUES(meta_description),
        focus_keyword = VALUES(focus_keyword),
        canonical_url = VALUES(canonical_url),
        og_title = VALUES(og_title),
        og_description = VALUES(og_description),
        og_image = VALUES(og_image),
        twitter_title = VALUES(twitter_title),
        twitter_description = VALUES(twitter_description),
        image_alt = VALUES(image_alt),
        robots_index = VALUES(robots_index),
        robots_follow = VALUES(robots_follow),
        include_in_sitemap = VALUES(include_in_sitemap),
        sitemap_priority = VALUES(sitemap_priority),
        sitemap_changefreq = VALUES(sitemap_changefreq),
        schema_json = VALUES(schema_json)`,
      [
        d.entityType,
        d.entityKey,
        d.metaTitle || null,
        d.metaDescription || null,
        d.focusKeyword || null,
        d.canonicalUrl || null,
        d.ogTitle || null,
        d.ogDescription || null,
        d.ogImage || null,
        d.twitterTitle || null,
        d.twitterDescription || null,
        d.imageAlt || null,
        d.robotsIndex ? 1 : 0,
        d.robotsFollow ? 1 : 0,
        d.includeInSitemap ? 1 : 0,
        d.sitemapPriority,
        d.sitemapChangefreq,
        schemaJson,
      ],
    )

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'seo_update',
      entityType: 'seo',
      entityId: `${d.entityType}:${d.entityKey}`,
      summary: `Updated On-Page SEO for ${d.entityType} "${d.entityKey}".`,
    })

    if (d.entityType === 'page') revalidatePath(d.entityKey)
    revalidatePath('/sitemap.xml')
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to save SEO settings.')
  }
}
