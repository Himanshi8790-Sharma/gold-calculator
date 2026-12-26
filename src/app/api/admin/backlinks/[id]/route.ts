import { NextResponse, type NextRequest } from 'next/server'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { backlinkSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

interface RouteCtx {
  params: Promise<{ id: string }>
}

export async function PUT(request: NextRequest, { params }: RouteCtx) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const id = Number((await params).id)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid backlink ID.' }, { status: 400 })
    }
    const body = await request.json().catch(() => null)
    const parsed = backlinkSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid backlink data.' },
        { status: 400 },
      )
    }
    const d = parsed.data
    let domain = d.referringDomain
    if (!domain) {
      try {
        domain = new URL(d.sourceUrl).hostname.replace(/^www\./i, '').toLowerCase()
      } catch {
        domain = ''
      }
    }
    const pool = getDbPool()
    await pool.execute(
      `UPDATE backlinks
       SET source_url = ?, referring_domain = ?, target_url = ?, anchor_text = ?,
           link_type = ?, status = ?, domain_rating = ?, contact_email = ?,
           notes = ?, acquired_at = ?, last_checked_at = ?
       WHERE id = ?`,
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
        id,
      ],
    )
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'backlink_update',
      entityType: 'backlink',
      entityId: id,
      summary: `Updated backlink #${id} (${domain}).`,
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to update backlink.')
  }
}

export async function DELETE(request: NextRequest, { params }: RouteCtx) {
  const auth = await requireAdminApi(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const id = Number((await params).id)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid backlink ID.' }, { status: 400 })
    }
    const pool = getDbPool()
    await pool.execute('DELETE FROM backlinks WHERE id = ?', [id])
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'backlink_delete',
      entityType: 'backlink',
      entityId: id,
      summary: `Deleted backlink #${id}.`,
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to delete backlink.')
  }
}
