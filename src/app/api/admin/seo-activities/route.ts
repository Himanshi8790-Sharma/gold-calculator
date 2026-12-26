import { NextResponse, type NextRequest } from 'next/server'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { seoActivitySchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const pool = getDbPool()
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM seo_activities ORDER BY COALESCE(activity_date, DATE(created_at)) DESC, id DESC LIMIT 100',
    )
    return NextResponse.json({
      items: rows.map((r) => ({
        id: Number(r.id),
        activityType: String(r.activity_type),
        title: String(r.title),
        targetUrl: String(r.target_url || ''),
        externalUrl: String(r.external_url || ''),
        status: String(r.status),
        notes: String(r.notes || ''),
        activityDate: r.activity_date ? String(r.activity_date).slice(0, 10) : null,
        createdAt: new Date(r.created_at).toISOString(),
      })),
    })
  } catch (err) {
    return apiError(err, 'Failed to fetch SEO activities.')
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = seoActivitySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid SEO activity.' },
        { status: 400 },
      )
    }
    const d = parsed.data
    const pool = getDbPool()
    const [res] = await pool.execute<ResultSetHeader>(
      `INSERT INTO seo_activities (
        activity_type, title, target_url, external_url, status, notes, activity_date, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.activityType,
        d.title,
        d.targetUrl || null,
        d.externalUrl || null,
        d.status,
        d.notes || null,
        d.activityDate || null,
        auth.session.user.id,
      ],
    )
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'seo_activity_create',
      entityType: 'seo_activity',
      entityId: res.insertId,
      summary: `Logged ${d.activityType} activity: "${d.title}".`,
    })
    return NextResponse.json({ id: res.insertId }, { status: 201 })
  } catch (err) {
    return apiError(err, 'Failed to log SEO activity.')
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const id = Number(request.nextUrl.searchParams.get('id') || 0)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid activity ID.' }, { status: 400 })
    }
    const pool = getDbPool()
    await pool.execute('DELETE FROM seo_activities WHERE id = ?', [id])
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to delete SEO activity.')
  }
}
