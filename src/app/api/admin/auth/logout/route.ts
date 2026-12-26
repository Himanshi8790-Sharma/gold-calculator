import { NextResponse, type NextRequest } from 'next/server'
import {
  SESSION_COOKIE_NAME,
  deleteAdminSessionByToken,
  getSessionFromToken,
  logActivity,
} from '@/lib/admin/auth'

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const session = await getSessionFromToken(token)
  await deleteAdminSessionByToken(token)

  if (session) {
    await logActivity({
      userId: session.user.id,
      userEmail: session.user.email,
      action: 'logout',
      entityType: 'auth',
      entityId: session.user.id,
      summary: 'Signed out of Admin Panel.',
    })
  }

  const response = NextResponse.json({ ok: true })
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
  return response
}
