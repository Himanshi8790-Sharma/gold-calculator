import { NextResponse, type NextRequest } from 'next/server'
import type { RowDataPacket } from 'mysql2/promise'
import { apiError, requireAdminApi } from '@/lib/admin/auth'
import { getDbPool } from '@/lib/db'

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const sp = request.nextUrl.searchParams
    const search = (sp.get('search') || '').trim()
    const action = (sp.get('action') || '').trim()
    const entityType = (sp.get('entityType') || '').trim()
    const page = Math.max(1, Number.parseInt(sp.get('page') || '1', 10) || 1)
    const limit = Math.min(100, Math.max(5, Number.parseInt(sp.get('limit') || '20', 10) || 20))
    const offset = (page - 1) * limit

    const where: string[] = []
    const params: Array<string | number> = []

    if (search) {
      where.push('(summary LIKE ? OR user_email LIKE ? OR entity_id LIKE ? OR action LIKE ?)')
      const like = `%${search}%`
      params.push(like, like, like, like)
    }
    if (action) {
      where.push('action = ?')
      params.push(action)
    }
    if (entityType) {
      where.push('entity_type = ?')
      params.push(entityType)
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
    const pool = getDbPool()

    const [countRows] = await pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM activity_logs ${whereSql}`,
      params,
    )
    const total = Number(countRows[0]?.total || 0)

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, user_id, user_email, action, entity_type, entity_id, summary, created_at
       FROM activity_logs
       ${whereSql}
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    )

    const [actionRows] = await pool.query<RowDataPacket[]>(
      'SELECT DISTINCT action FROM activity_logs ORDER BY action ASC',
    )
    const [entityRows] = await pool.query<RowDataPacket[]>(
      'SELECT DISTINCT entity_type FROM activity_logs ORDER BY entity_type ASC',
    )

    return NextResponse.json({
      items: rows.map((r) => ({
        id: Number(r.id),
        userId: r.user_id != null ? Number(r.user_id) : null,
        userEmail: r.user_email ? String(r.user_email) : 'system',
        action: String(r.action),
        entityType: String(r.entity_type),
        entityId: r.entity_id ? String(r.entity_id) : null,
        summary: String(r.summary),
        createdAt: new Date(r.created_at).toISOString(),
      })),
      filters: {
        actions: actionRows.map((r) => String(r.action)).filter(Boolean),
        entityTypes: entityRows.map((r) => String(r.entity_type)).filter(Boolean),
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    })
  } catch (err) {
    return apiError(err, 'Failed to fetch activity logs.')
  }
}
