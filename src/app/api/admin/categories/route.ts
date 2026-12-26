import { revalidatePath } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { categorySchema, slugify } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const pool = getDbPool()
    const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT
        c.id, c.name, c.slug, c.description, c.created_at, c.updated_at,
        COUNT(b.id) AS blog_count
      FROM blog_categories c
      LEFT JOIN blogs b ON b.category_id = c.id
      GROUP BY c.id
      ORDER BY c.name ASC
    `)
    return NextResponse.json({
      items: rows.map((r) => ({
        id: Number(r.id),
        name: String(r.name),
        slug: String(r.slug),
        description: String(r.description || ''),
        blogCount: Number(r.blog_count || 0),
        createdAt: new Date(r.created_at).toISOString(),
        updatedAt: new Date(r.updated_at).toISOString(),
      })),
    })
  } catch (err) {
    return apiError(err, 'Failed to load categories.')
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = categorySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid category data.' },
        { status: 400 },
      )
    }

    const slug = slugify(parsed.data.slug || parsed.data.name)
    if (!slug) {
      return NextResponse.json({ error: 'Invalid category slug.' }, { status: 400 })
    }

    const pool = getDbPool()
    const [res] = await pool.execute<ResultSetHeader>(
      'INSERT INTO blog_categories (name, slug, description) VALUES (?, ?, ?)',
      [parsed.data.name, slug, parsed.data.description || null],
    )

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'category_create',
      entityType: 'category',
      entityId: res.insertId,
      summary: `Created category "${parsed.data.name}".`,
    })
    revalidatePath('/blog/')
    revalidatePath('/sitemap.xml')

    return NextResponse.json({ id: res.insertId, slug }, { status: 201 })
  } catch (err) {
    return apiError(err, 'Failed to create category.')
  }
}
