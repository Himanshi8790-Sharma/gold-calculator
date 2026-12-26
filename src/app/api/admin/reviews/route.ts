import { NextResponse, type NextRequest } from 'next/server'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { reviewInputSchema, reviewStatusPatchSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

function mapReview(r: RowDataPacket) {
  return {
    id: Number(r.id),
    reviewerName: String(r.reviewer_name),
    reviewerRole: String(r.reviewer_role || ''),
    rating: Number(r.rating || 5),
    title: String(r.title || ''),
    content: String(r.content || ''),
    status: String(r.status) as 'pending' | 'approved' | 'rejected',
    featured: Boolean(r.featured),
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  }
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const sp = request.nextUrl.searchParams
    const status = (sp.get('status') || '').trim()
    const search = (sp.get('search') || '').trim()

    const where: string[] = []
    const params: string[] = []
    if (status === 'pending' || status === 'approved' || status === 'rejected') {
      where.push('status = ?')
      params.push(status)
    }
    if (search) {
      where.push('(reviewer_name LIKE ? OR reviewer_role LIKE ? OR title LIKE ? OR content LIKE ?)')
      const like = `%${search}%`
      params.push(like, like, like, like)
    }
    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''

    const pool = getDbPool()
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT * FROM reviews ${whereSql} ORDER BY featured DESC, created_at DESC, id DESC`,
      params,
    )
    const [countRows] = await pool.query<RowDataPacket[]>(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected,
        SUM(CASE WHEN featured = 1 THEN 1 ELSE 0 END) AS featured
      FROM reviews
    `)
    const c = countRows[0] || {}

    return NextResponse.json({
      items: rows.map(mapReview),
      counts: {
        total: Number(c.total || 0),
        pending: Number(c.pending || 0),
        approved: Number(c.approved || 0),
        rejected: Number(c.rejected || 0),
        featured: Number(c.featured || 0),
      },
    })
  } catch (err) {
    return apiError(err, 'Failed to fetch reviews.')
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = reviewInputSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid review input.' },
        { status: 400 },
      )
    }

    const d = parsed.data
    const pool = getDbPool()
    const [res] = await pool.execute<ResultSetHeader>(
      `INSERT INTO reviews (reviewer_name, reviewer_role, rating, title, content, status, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [d.reviewerName, d.reviewerRole, d.rating, d.title, d.content, d.status, d.featured ? 1 : 0],
    )

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'review_create',
      entityType: 'review',
      entityId: res.insertId,
      summary: `Created review by ${d.reviewerName} (${d.rating}/5, ${d.status}).`,
    })

    return NextResponse.json({ id: res.insertId }, { status: 201 })
  } catch (err) {
    return apiError(err, 'Failed to create review.')
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const id = Number(body?.id || 0)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid review ID.' }, { status: 400 })
    }

    const parsed = reviewInputSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid review input.' },
        { status: 400 },
      )
    }

    const d = parsed.data
    const pool = getDbPool()
    const [res] = await pool.execute<ResultSetHeader>(
      `UPDATE reviews
       SET reviewer_name = ?, reviewer_role = ?, rating = ?, title = ?, content = ?, status = ?, featured = ?
       WHERE id = ?`,
      [d.reviewerName, d.reviewerRole, d.rating, d.title, d.content, d.status, d.featured ? 1 : 0, id],
    )
    if (res.affectedRows === 0) {
      return NextResponse.json({ error: 'Review not found.' }, { status: 404 })
    }

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'review_update',
      entityType: 'review',
      entityId: id,
      summary: `Updated review #${id} by ${d.reviewerName} (${d.status}).`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to update review.')
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = reviewStatusPatchSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid moderation update.' },
        { status: 400 },
      )
    }

    const { id, status, featured } = parsed.data
    const sets: string[] = []
    const params: Array<string | number> = []

    if (status) {
      sets.push('status = ?')
      params.push(status)
    }
    if (typeof featured === 'boolean') {
      sets.push('featured = ?')
      params.push(featured ? 1 : 0)
    }
    if (sets.length === 0) {
      return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 })
    }

    const pool = getDbPool()
    await pool.execute(`UPDATE reviews SET ${sets.join(', ')} WHERE id = ?`, [...params, id])

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: status ? `review_${status}` : 'review_feature',
      entityType: 'review',
      entityId: id,
      summary: `Moderated review #${id}${status ? ` -> ${status}` : ''}${typeof featured === 'boolean' ? ` (featured: ${featured ? 'yes' : 'no'})` : ''}.`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to moderate review.')
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const id = Number(request.nextUrl.searchParams.get('id') || 0)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid review ID.' }, { status: 400 })
    }

    const pool = getDbPool()
    await pool.execute('DELETE FROM reviews WHERE id = ?', [id])
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'review_delete',
      entityType: 'review',
      entityId: id,
      summary: `Deleted review #${id}.`,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to delete review.')
  }
}
