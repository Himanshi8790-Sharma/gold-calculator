import { revalidatePath } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { serializeBlogRow } from '@/lib/admin/queries'
import {
  blogInputSchema,
  sanitizeRichHtml,
  slugify,
  validateOptionalJsonString,
} from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const { searchParams } = request.nextUrl
    const search = (searchParams.get('search') || '').trim()
    const status = (searchParams.get('status') || '').trim()
    const categoryId = Number(searchParams.get('categoryId') || 0)
    const page = Math.max(1, Number(searchParams.get('page') || 1) || 1)
    const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || 10) || 10))
    const offset = (page - 1) * limit

    const where: string[] = []
    const params: Array<string | number> = []

    if (search) {
      where.push('(b.title LIKE ? OR b.slug LIKE ? OR b.excerpt LIKE ?)')
      const like = `%${search}%`
      params.push(like, like, like)
    }
    if (status === 'draft' || status === 'scheduled' || status === 'published') {
      where.push('b.status = ?')
      params.push(status)
    }
    if (Number.isInteger(categoryId) && categoryId > 0) {
      where.push('b.category_id = ?')
      params.push(categoryId)
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
    const pool = getDbPool()

    const [countRows] = await pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM blogs b ${whereSql}`,
      params,
    )
    const total = Number(countRows[0]?.total || 0)

    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT
         b.*,
         c.name AS category_name,
         c.slug AS category_slug,
         GROUP_CONCAT(t.name SEPARATOR '||') AS tags_csv
       FROM blogs b
       LEFT JOIN blog_categories c ON c.id = b.category_id
       LEFT JOIN blog_tag_map m ON m.blog_id = b.id
       LEFT JOIN blog_tags t ON t.id = m.tag_id
       ${whereSql}
       GROUP BY b.id
       ORDER BY b.updated_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    )

    return NextResponse.json({
      items: rows.map(serializeBlogRow),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    })
  } catch (err) {
    return apiError(err, 'Failed to fetch blogs.')
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = blogInputSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid blog data.' },
        { status: 400 },
      )
    }

    const data = parsed.data
    const slug = slugify(data.slug || data.title)
    if (!slug) {
      return NextResponse.json({ error: 'Unable to generate a valid slug.' }, { status: 400 })
    }

    let validSchemaJson: string | null = null
    try {
      validSchemaJson = validateOptionalJsonString(data.schemaJson)
    } catch {
      return NextResponse.json({ error: 'Schema markup must be valid JSON.' }, { status: 400 })
    }

    const sanitizedHtml = sanitizeRichHtml(data.contentHtml)
    const publishedAt =
      data.status === 'published'
        ? data.publishedAt
          ? new Date(data.publishedAt)
          : new Date()
        : null
    const scheduledAt =
      data.status === 'scheduled' && data.scheduledAt ? new Date(data.scheduledAt) : null
    const canonical =
      data.canonicalUrl || `https://goldscalculator.us.com/blog/category/${slug}/`

    const pool = getDbPool()
    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO blogs (
        title, slug, excerpt, content_html, category_id,
        author_name, author_role, author_bio,
        featured_image_url, featured_image_alt,
        status, featured, read_time, scheduled_at, published_at,
        meta_title, meta_description, focus_keyword, canonical_url,
        og_title, og_description, og_image,
        twitter_title, twitter_description,
        robots_index, robots_follow, schema_json,
        key_takeaways_json, faqs_json, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.title,
        slug,
        data.excerpt,
        sanitizedHtml,
        data.categoryId ?? null,
        data.authorName,
        data.authorRole,
        data.authorBio || null,
        data.featuredImageUrl || null,
        data.featuredImageAlt,
        data.status,
        data.featured ? 1 : 0,
        data.readTime,
        scheduledAt,
        publishedAt,
        data.metaTitle || data.title,
        data.metaDescription || data.excerpt,
        data.focusKeyword || null,
        canonical,
        data.ogTitle || data.metaTitle || data.title,
        data.ogDescription || data.metaDescription || data.excerpt,
        data.ogImage || data.featuredImageUrl || null,
        data.twitterTitle || data.metaTitle || data.title,
        data.twitterDescription || data.metaDescription || data.excerpt,
        data.robotsIndex ? 1 : 0,
        data.robotsFollow ? 1 : 0,
        validSchemaJson,
        JSON.stringify(data.keyTakeaways),
        JSON.stringify(data.faqs),
        auth.session.user.id,
      ],
    )

    const blogId = result.insertId
    for (const tagName of data.tags) {
      const tagSlug = slugify(tagName)
      if (!tagSlug) continue
      await pool.execute('INSERT IGNORE INTO blog_tags (name, slug) VALUES (?, ?)', [
        tagName,
        tagSlug,
      ])
      const [tagRows] = await pool.execute<RowDataPacket[]>(
        'SELECT id FROM blog_tags WHERE slug = ? LIMIT 1',
        [tagSlug],
      )
      if (tagRows[0]) {
        await pool.execute(
          'INSERT IGNORE INTO blog_tag_map (blog_id, tag_id) VALUES (?, ?)',
          [blogId, tagRows[0].id],
        )
      }
    }

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'blog_create',
      entityType: 'blog',
      entityId: blogId,
      summary: `Created ${data.status} blog "${data.title}".`,
    })

    revalidatePath('/blog/')
    revalidatePath('/')
    revalidatePath(`/blog/category/${slug}/`)
    revalidatePath('/sitemap.xml')

    return NextResponse.json({ id: blogId, slug }, { status: 201 })
  } catch (err) {
    return apiError(err, 'Failed to create blog.')
  }
}
