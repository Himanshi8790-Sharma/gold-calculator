import { revalidatePath } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import type { RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { cmsPageUpdateSchema } from '@/lib/admin/validation'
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
      return NextResponse.json({ error: 'Invalid page ID.' }, { status: 400 })
    }

    const body = await request.json().catch(() => null)
    const parsed = cmsPageUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid page update data.' },
        { status: 400 },
      )
    }

    const pool = getDbPool()
    const [existing] = await pool.execute<RowDataPacket[]>(
      'SELECT route_path FROM cms_pages WHERE id = ? LIMIT 1',
      [id],
    )
    if (!existing[0]) {
      return NextResponse.json({ error: 'Page not found.' }, { status: 404 })
    }

    const data = parsed.data
    await pool.execute(
      `UPDATE cms_pages
       SET title = ?, hero_label = ?, hero_heading = ?, hero_description = ?,
           sections_json = ?, status = ?, updated_by = ?
       WHERE id = ?`,
      [
        data.title,
        data.heroLabel,
        data.heroHeading,
        data.heroDescription,
        JSON.stringify(data.sections),
        data.status,
        auth.session.user.id,
        id,
      ],
    )

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'page_update',
      entityType: 'page',
      entityId: id,
      summary: `Updated CMS content for "${data.title}".`,
    })

    revalidatePath(String(existing[0].route_path))
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to update page.')
  }
}
