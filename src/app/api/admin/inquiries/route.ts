import { NextResponse, type NextRequest } from 'next/server'
import type { RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { contactInquiryStatusSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const status = (request.nextUrl.searchParams.get('status') || '').trim()
    const search = (request.nextUrl.searchParams.get('search') || '').trim()
    const where: string[] = []
    const params: Array<string> = []

    if (status === 'unread' || status === 'read') {
      where.push('status = ?')
      params.push(status)
    }
    if (search) {
      where.push('(first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR topic LIKE ? OR message LIKE ?)')
      const like = `%${search}%`
      params.push(like, like, like, like, like)
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
    const pool = getDbPool()
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT id, first_name, last_name, email, topic, message, status, created_at, updated_at
       FROM contact_inquiries ${whereSql}
       ORDER BY created_at DESC
       LIMIT 200`,
      params,
    )

    return NextResponse.json({
      items: rows.map((r) => ({
        id: Number(r.id),
        firstName: String(r.first_name),
        lastName: String(r.last_name || ''),
        email: String(r.email),
        topic: String(r.topic || 'General Question'),
        message: String(r.message),
        status: r.status === 'read' ? 'read' : 'unread',
        createdAt: new Date(r.created_at).toISOString(),
        updatedAt: new Date(r.updated_at).toISOString(),
      })),
    })
  } catch (err) {
    return apiError(err, 'Failed to fetch inquiries.')
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = contactInquiryStatusSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid inquiry status payload.' }, { status: 400 })
    }
    const pool = getDbPool()
    await pool.execute('UPDATE contact_inquiries SET status = ? WHERE id = ?', [
      parsed.data.status,
      parsed.data.id,
    ])
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to update inquiry.')
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const id = Number(request.nextUrl.searchParams.get('id') || 0)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 })
    }
    const pool = getDbPool()
    await pool.execute('DELETE FROM contact_inquiries WHERE id = ?', [id])
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'inquiry_delete',
      entityType: 'inquiry',
      entityId: id,
      summary: `Deleted contact inquiry #${id}.`,
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to delete inquiry.')
  }
}
