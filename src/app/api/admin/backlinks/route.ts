import { NextResponse, type NextRequest } from 'next/server'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { backlinkSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

function extractDomain(urlStr: string): string {
  try {
    return new URL(urlStr).hostname.replace(/^www\./i, '').toLowerCase()
  } catch {
    return ''
  }
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const search = (request.nextUrl.searchParams.get('search') || '').trim()
    const status = (request.nextUrl.searchParams.get('status') || '').trim()
    const page = Math.max(1, Number(request.nextUrl.searchParams.get('page') || 1) || 1)
    const limit = Math.min(50, Math.max(1, Number(request.nextUrl.searchParams.get('limit') || 20) || 20))
    const offset = (page - 1) * limit

    const where: string[] = []
    const params: Array<string | number> = []

    if (search) {
      where.push('(referring_domain LIKE ? OR source_url LIKE ? OR anchor_text LIKE ? OR target_url LIKE ?)')
      const like = `%${search}%`
      params.push(like, like, like, like)
    }
    if (['prospect', 'active', 'lost', 'broken', 'rejected'].includes(status)) {
      where.push('status = ?')
      params.push(status)
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
    const pool = getDbPool()
    const [countRows] = await pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM backlinks ${whereSql}`,
      params,
    )
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT * FROM backlinks ${whereSql} ORDER BY updated_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    )

    const total = Number(countRows[0]?.total || 0)
    return NextResponse.json({
      items: rows.map((r) => ({
        id: Number(r.id),
        sourceUrl: String(r.source_url),
        referringDomain: String(r.referring_domain),
        targetUrl: String(r.target_url),
        anchorText: String(r.anchor_text || ''),
        linkType: String(r.link_type),
        status: String(r.status),
        domainRating: r.domain_rating != null ? Number(r.domain_rating) : null,
        contactEmail: String(r.contact_email || ''),
        notes: String(r.notes || ''),
        acquiredAt: r.acquired_at ? String(r.acquired_at).slice(0, 10) : null,
        lastCheckedAt: r.last_checked_at ? String(r.last_checked_at).slice(0, 10) : null,
        createdAt: new Date(r.created_at).toISOString(),
        updatedAt: new Date(r.updated_at).toISOString(),
      })),
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    })
  } catch (err) {
    return apiError(err, 'Failed to fetch backlinks.')
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = backlinkSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid backlink data.' },
        { status: 400 },
      )
    }
    const d = parsed.data
    const domain = d.referringDomain || extractDomain(d.sourceUrl)
    const pool = getDbPool()
    const [res] = await pool.execute<ResultSetHeader>(
      `INSERT INTO backlinks (
        source_url, referring_domain, target_url, anchor_text, link_type, status,
        domain_rating, contact_email, notes, acquired_at, last_checked_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.sourceUrl,
        domain,
        d.targetUrl,
        d.anchorText,
        d.linkType,
        d.status,
        d.domainRating ?? null,
        d.contactEmail || null,
        d.notes || null,
        d.acquiredAt || null,
        d.lastCheckedAt || null,
      ],
    )
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'backlink_create',
      entityType: 'backlink',
      entityId: res.insertId,
      summary: `Added backlink record from ${domain}.`,
    })
    return NextResponse.json({ id: res.insertId }, { status: 201 })
  } catch (err) {
    return apiError(err, 'Failed to create backlink.')
  }
}
