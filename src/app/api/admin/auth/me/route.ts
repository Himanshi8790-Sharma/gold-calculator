import { NextResponse, type NextRequest } from 'next/server'
import type { RowDataPacket } from 'mysql2/promise'
import {
  apiError,
  hashPassword,
  logActivity,
  requireAdminApi,
  verifyPassword,
} from '@/lib/admin/auth'
import { passwordChangeSchema, profileUpdateSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response
  return NextResponse.json({ user: auth.session.user })
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const mode = body?.mode === 'password' ? 'password' : 'profile'
    const pool = getDbPool()

    if (mode === 'password') {
      const parsed = passwordChangeSchema.safeParse(body)
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || 'Invalid password input.' },
          { status: 400 },
        )
      }

      const [rows] = await pool.execute<RowDataPacket[]>(
        'SELECT password_hash FROM admin_users WHERE id = ? LIMIT 1',
        [auth.session.user.id],
      )
      if (!rows[0] || !(await verifyPassword(parsed.data.currentPassword, String(rows[0].password_hash)))) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 })
      }

      const newHash = await hashPassword(parsed.data.newPassword)
      await pool.execute('UPDATE admin_users SET password_hash = ? WHERE id = ?', [
        newHash,
        auth.session.user.id,
      ])
      await logActivity({
        userId: auth.session.user.id,
        userEmail: auth.session.user.email,
        action: 'password_change',
        entityType: 'admin_user',
        entityId: auth.session.user.id,
        summary: 'Updated admin account password.',
      })
      return NextResponse.json({ ok: true, message: 'Password updated successfully.' })
    }

    const parsed = profileUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid profile input.' },
        { status: 400 },
      )
    }

    await pool.execute('UPDATE admin_users SET name = ?, email = ? WHERE id = ?', [
      parsed.data.name,
      parsed.data.email.toLowerCase(),
      auth.session.user.id,
    ])
    await logActivity({
      userId: auth.session.user.id,
      userEmail: parsed.data.email.toLowerCase(),
      action: 'profile_update',
      entityType: 'admin_user',
      entityId: auth.session.user.id,
      summary: `Updated admin profile (${parsed.data.name}).`,
    })
    return NextResponse.json({
      ok: true,
      user: {
        ...auth.session.user,
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
      },
    })
  } catch (err) {
    return apiError(err, 'Failed to update account.')
  }
}
