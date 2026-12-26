import { revalidatePath } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import type { RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { serializeBlogRow } from '@/lib/admin/queries'
import {
  blogInputSchema,
  sanitizeRichHtml,
  slugify,
  validateOptionalJsonString,
} from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

interface RouteCtx {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: RouteCtx) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const id = Number((await params).id)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid blog ID.' }, { status: 400 })
    }

    const pool = getDbPool()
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
       WHERE b.id = ?
       GROUP BY b.id
       LIMIT 1`,
      [id],
    )
    if (!rows[0]) {
      return NextResponse.json({ error: 'Blog not found.' }, { status: 404 })
    }
    return NextResponse.json({ item: serializeBlogRow(rows[0]) })
  } catch (err) {
    return apiError(err, 'Failed to fetch blog.')
  }
}

export async function PUT(request: NextRequest, { params }: RouteCtx) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const id = Number((await params).id)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid blog ID.' }, { status: 400 })
    }

    const body = await request.json().catch(() => null)
    const parsed = blogInputSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid blog data.' },
        { status: 400 },
      )
    }

    const pool = getDbPool()
    const [existing] = await pool.execute<RowDataPacket[]>(
      'SELECT id, slug, published_at FROM blogs WHERE id = ? LIMIT 1',
      [id],
    )
    if (!existing[0]) {
      return NextResponse.json({ error: 'Blog not found.' }, { status: 404 })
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

    const publishedAt =
      data.status === 'published'
        ? data.publishedAt
          ? new Date(data.publishedAt)
          : existing[0].published_at
            ? new Date(existing[0].published_at)
            : new Date()
        : null
    const scheduledAt =
      data.status === 'scheduled' && data.scheduledAt ? new Date(data.scheduledAt) : null
    const canonical =
      data.canonicalUrl || `https://goldscalculator.us.com/blog/category/${slug}/`

    await pool.execute(
      `UPDATE blogs SET
        title = ?, slug = ?, excerpt = ?, content_html = ?, category_id = ?,
        author_name = ?, author_role = ?, author_bio = ?,
        featured_image_url = ?, featured_image_alt = ?,
        status = ?, featured = ?, read_time = ?, scheduled_at = ?, published_at = ?,
        meta_title = ?, meta_description = ?, focus_keyword = ?, canonical_url = ?,
        og_title = ?, og_description = ?, og_image = ?,
        twitter_title = ?, twitter_description = ?,
        robots_index = ?, robots_follow = ?, schema_json = ?,
        key_takeaways_json = ?, faqs_json = ?
       WHERE id = ?`,
      [
        data.title,
        slug,
        data.excerpt,
        sanitizeRichHtml(data.contentHtml),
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
        id,
      ],
    )

    await pool.execute('DELETE FROM blog_tag_map WHERE blog_id = ?', [id])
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
          [id, tagRows[0].id],
        )
      }
    }

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'blog_update',
      entityType: 'blog',
      entityId: id,
      summary: `Updated blog "${data.title}" (${data.status}).`,
    })

    revalidatePath('/blog/')
    revalidatePath('/')
    revalidatePath(`/blog/category/${String(existing[0].slug)}/`)
    revalidatePath(`/blog/category/${slug}/`)
    revalidatePath('/sitemap.xml')

    return NextResponse.json({ ok: true, id, slug })
  } catch (err) {
    return apiError(err, 'Failed to update blog.')
  }
}

export async function DELETE(request: NextRequest, { params }: RouteCtx) {
  const auth = await requireAdminApi(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const id = Number((await params).id)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid blog ID.' }, { status: 400 })
    }

    const pool = getDbPool()
    const [existing] = await pool.execute<RowDataPacket[]>(
      'SELECT title, slug FROM blogs WHERE id = ? LIMIT 1',
      [id],
    )
    if (!existing[0]) {
      return NextResponse.json({ error: 'Blog not found.' }, { status: 404 })
    }

    await pool.execute('DELETE FROM blogs WHERE id = ?', [id])
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'blog_delete',
      entityType: 'blog',
      entityId: id,
      summary: `Deleted blog "${String(existing[0].title)}".`,
    })

    revalidatePath('/blog/')
    revalidatePath('/')
    revalidatePath(`/blog/category/${String(existing[0].slug)}/`)
    revalidatePath('/sitemap.xml')

    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to delete blog.')
  }
}
