import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { NextResponse, type NextRequest } from 'next/server'
import type { RowDataPacket } from 'mysql2/promise'
import { getDbPool } from '@/lib/db'

export const SESSION_COOKIE_NAME = 'gc_admin_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days

export interface AdminUser {
  id: number
  name: string
  email: string
  role: 'admin' | 'editor'
  avatarUrl: string | null
  lastLoginAt: string | null
}

export interface AdminSession {
  sessionId: number
  user: AdminUser
  expiresAt: Date
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12)
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim().slice(0, 64)
  return request.headers.get('x-real-ip')?.trim().slice(0, 64) || ''
}

export function buildSessionCookieOptions(expiresAt: Date) {
  const isProd = process.env.NODE_ENV === 'production'
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: isProd,
    path: '/',
    expires: expiresAt,
  }
}

export async function createAdminSession(
  userId: number,
  ipAddress: string,
  userAgent: string,
): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString('hex')
  const tokenHash = hashToken(token)
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
  const pool = getDbPool()

  await pool.execute(
    `INSERT INTO admin_sessions (user_id, token_hash, ip_address, user_agent, expires_at)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, tokenHash, ipAddress || null, userAgent.slice(0, 500) || null, expiresAt],
  )
  await pool.execute('UPDATE admin_users SET last_login_at = NOW() WHERE id = ?', [userId])

  return { token, expiresAt }
}

export async function getSessionFromToken(token: string | undefined): Promise<AdminSession | null> {
  if (!token || token.length < 32) return null
  try {
    const pool = getDbPool()
    const tokenHash = hashToken(token)
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT
         s.id AS session_id,
         s.expires_at,
         u.id AS user_id,
         u.name,
         u.email,
         u.role,
         u.avatar_url,
         u.last_login_at
       FROM admin_sessions s
       INNER JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > NOW()
       LIMIT 1`,
      [tokenHash],
    )
    if (!rows || rows.length === 0) return null
    const row = rows[0]
    return {
      sessionId: Number(row.session_id),
      expiresAt: new Date(row.expires_at),
      user: {
        id: Number(row.user_id),
        name: String(row.name),
        email: String(row.email),
        role: row.role === 'editor' ? 'editor' : 'admin',
        avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
        lastLoginAt: row.last_login_at ? new Date(row.last_login_at).toISOString() : null,
      },
    }
  } catch {
    return null
  }
}

export async function getServerAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  return getSessionFromToken(token)
}

export async function requireAdminPageSession(): Promise<AdminSession> {
  const session = await getServerAdminSession()
  if (!session) redirect('/admin/login/')
  return session
}

export async function requireAdminApi(
  request: NextRequest,
  roles: ReadonlyArray<'admin' | 'editor'> = ['admin', 'editor'],
): Promise<{ session: AdminSession } | { response: NextResponse }> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const session = await getSessionFromToken(token)
  if (!session) {
    return {
      response: NextResponse.json(
        { error: 'Authentication required.' },
        { status: 401, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
      ),
    }
  }
  if (!roles.includes(session.user.role)) {
    return {
      response: NextResponse.json(
        { error: 'Forbidden: insufficient permissions.' },
        { status: 403, headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
      ),
    }
  }
  return { session }
}

export async function deleteAdminSessionByToken(token: string | undefined): Promise<void> {
  if (!token) return
  try {
    const pool = getDbPool()
    await pool.execute('DELETE FROM admin_sessions WHERE token_hash = ?', [hashToken(token)])
  } catch {
    // Ignore cleanup errors on logout
  }
}

export async function logActivity(params: {
  userId?: number | null
  userEmail?: string | null
  action: string
  entityType: string
  entityId?: string | number | null
  summary: string
}): Promise<void> {
  try {
    const pool = getDbPool()
    await pool.execute(
      `INSERT INTO activity_logs (user_id, user_email, action, entity_type, entity_id, summary)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        params.userId ?? null,
        params.userEmail ?? null,
        params.action.slice(0, 80),
        params.entityType.slice(0, 60),
        params.entityId != null ? String(params.entityId).slice(0, 120) : null,
        params.summary.slice(0, 500),
      ],
    )
  } catch {
    // Logging must never break primary mutations
  }
}

export function apiError(err: unknown, fallback = 'Unexpected server error.', status = 500) {
  const code =
    err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
      ? err.code
      : undefined
  if (code === 'ER_DUP_ENTRY') {
    return NextResponse.json(
      { error: 'A record with this unique value (e.g. slug or email) already exists.' },
      { status: 409 },
    )
  }
  if (code === 'ECONNREFUSED' || code === 'ENOTFOUND' || code === 'ER_ACCESS_DENIED_ERROR') {
    return NextResponse.json(
      { error: 'Database connection unavailable. Please check DATABASE_URL configuration.' },
      { status: 503 },
    )
  }
  const message =
    err instanceof Error
      ? err.message.replace(/mysql2?:\/\/[^\s'"]+/gi, 'mysql://[redacted]')
      : fallback
  return NextResponse.json({ error: message || fallback }, { status })
}
