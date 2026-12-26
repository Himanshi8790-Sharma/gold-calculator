import { NextResponse, type NextRequest } from 'next/server'
import type { RowDataPacket } from 'mysql2/promise'
import {
  apiError,
  buildSessionCookieOptions,
  createAdminSession,
  getClientIp,
  logActivity,
  verifyPassword,
} from '@/lib/admin/auth'
import { loginSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credentials payload.' },
        { status: 400 },
      )
    }

    const email = parsed.data.email.toLowerCase()
    const pool = getDbPool()
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT id, name, email, password_hash, role, avatar_url FROM admin_users WHERE email = ? LIMIT 1',
      [email],
    )

    const user = rows[0]
    if (!user || !(await verifyPassword(parsed.data.password, String(user.password_hash)))) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 },
      )
    }

    const { token, expiresAt } = await createAdminSession(
      Number(user.id),
      getClientIp(request),
      request.headers.get('user-agent') || '',
    )

    await logActivity({
      userId: Number(user.id),
      userEmail: String(user.email),
      action: 'login',
      entityType: 'auth',
      entityId: String(user.id),
      summary: 'Signed in to Admin Panel.',
    })

    const response = NextResponse.json(
      {
        user: {
          id: Number(user.id),
          name: String(user.name),
          email: String(user.email),
          role: user.role === 'editor' ? 'editor' : 'admin',
          avatarUrl: user.avatar_url ? String(user.avatar_url) : null,
        },
      },
      { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    )
    response.cookies.set({ ...buildSessionCookieOptions(expiresAt), value: token })
    return response
  } catch (err) {
    return apiError(err, 'Unable to sign in.')
  }
}
