import { revalidatePath } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { categorySchema, slugify } from '@/lib/admin/validation'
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
      return NextResponse.json({ error: 'Invalid category ID.' }, { status: 400 })
    }

    const body = await request.json().catch(() => null)
    const parsed = categorySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid category data.' },
        { status: 400 },
      )
    }

    const slug = slugify(parsed.data.slug || parsed.data.name)
    const pool = getDbPool()
    await pool.execute(
      'UPDATE blog_categories SET name = ?, slug = ?, description = ? WHERE id = ?',
      [parsed.data.name, slug, parsed.data.description || null, id],
    )
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'category_update',
      entityType: 'category',
      entityId: id,
      summary: `Updated category "${parsed.data.name}".`,
    })
    revalidatePath('/blog/')
    revalidatePath('/sitemap.xml')
    return NextResponse.json({ ok: true, slug })
  } catch (err) {
    return apiError(err, 'Failed to update category.')
  }
}

export async function DELETE(request: NextRequest, { params }: RouteCtx) {
  const auth = await requireAdminApi(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const id = Number((await params).id)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid category ID.' }, { status: 400 })
    }

    const pool = getDbPool()
    await pool.execute('DELETE FROM blog_categories WHERE id = ?', [id])
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'category_delete',
      entityType: 'category',
      entityId: id,
      summary: `Deleted category #${id}.`,
    })
    revalidatePath('/blog/')
    revalidatePath('/sitemap.xml')
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to delete category.')
  }
}
