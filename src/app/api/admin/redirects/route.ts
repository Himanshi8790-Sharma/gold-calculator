import { NextResponse, type NextRequest } from 'next/server'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { invalidateRedirectsCache } from '@/lib/admin/redirectsCache'
import { redirectRuleSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'
import { PREFERRED_HOST } from '@/lib/seo'

function normalizePath(raw: string): string {
  const withoutHash = raw.split('#')[0].split('?')[0].trim()
  if (!withoutHash) return '/'
  let p = withoutHash.startsWith('/') ? withoutHash : `/${withoutHash}`
  p = p.replace(/\/{2,}/g, '/')
  if (p.length > 1 && p.endsWith('/')) {
    return p
  }
  return p
}

function comparablePath(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const url = new URL(trimmed)
      if (url.hostname.toLowerCase() !== PREFERRED_HOST.toLowerCase()) {
        return ''
      }
      return normalizePath(url.pathname).replace(/\/+$/, '') || '/'
    }
  } catch {
    return ''
  }
  return normalizePath(trimmed).replace(/\/+$/, '') || '/'
}

function mapRedirect(r: RowDataPacket) {
  return {
    id: Number(r.id),
    sourcePath: String(r.source_path),
    targetUrl: String(r.target_url),
    statusCode: Number(r.status_code) === 308 ? 308 : 301,
    isActive: Boolean(r.is_active),
    notes: String(r.notes || ''),
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  }
}

async function detectRedirectLoop(
  sourcePath: string,
  targetUrl: string,
  excludeId?: number,
): Promise<string | null> {
  const srcKey = comparablePath(sourcePath)
  const tgtKey = comparablePath(targetUrl)

  if (!srcKey) return 'Invalid source path.'
  if (tgtKey && srcKey === tgtKey) {
    return 'Self-redirect detected: source path and target URL point to the same path.'
  }

  // Only local target paths can participate in an internal redirect cycle
  if (!tgtKey) return null

  const pool = getDbPool()
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, source_path, target_url FROM redirects WHERE is_active = 1',
  )

  const adjacency = new Map<string, string>()
  for (const r of rows) {
    if (excludeId && Number(r.id) === excludeId) continue
    const s = comparablePath(String(r.source_path))
    const t = comparablePath(String(r.target_url))
    if (s && t) adjacency.set(s, t)
  }
  adjacency.set(srcKey, tgtKey)

  const visited = new Set<string>([srcKey])
  let cursor: string | undefined = tgtKey
  let steps = 0
  while (cursor && steps < 50) {
    if (visited.has(cursor)) {
      return `Redirect loop detected involving "${cursor}". Please fix the circular target.`
    }
    visited.add(cursor)
    cursor = adjacency.get(cursor)
    steps++
  }

  return null
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const search = (request.nextUrl.searchParams.get('search') || '').trim()
    const pool = getDbPool()
    const [rows] = await pool.execute<RowDataPacket[]>(
      search
        ? `SELECT * FROM redirects
           WHERE source_path LIKE ? OR target_url LIKE ? OR notes LIKE ?
           ORDER BY updated_at DESC, id DESC`
        : 'SELECT * FROM redirects ORDER BY updated_at DESC, id DESC',
      search ? [`%${search}%`, `%${search}%`, `%${search}%`] : [],
    )
    return NextResponse.json({ items: rows.map(mapRedirect) })
  } catch (err) {
    return apiError(err, 'Failed to fetch redirect rules.')
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = redirectRuleSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid redirect rule.' },
        { status: 400 },
      )
    }

    const sourcePath = normalizePath(parsed.data.sourcePath)
    const targetUrl = parsed.data.targetUrl.trim()

    if (parsed.data.isActive) {
      const loopErr = await detectRedirectLoop(sourcePath, targetUrl)
      if (loopErr) {
        return NextResponse.json({ error: loopErr }, { status: 400 })
      }
    } else if (comparablePath(sourcePath) === comparablePath(targetUrl)) {
      return NextResponse.json(
        { error: 'Self-redirect detected: source path and target URL cannot be identical.' },
        { status: 400 },
      )
    }

    const pool = getDbPool()
    const [res] = await pool.execute<ResultSetHeader>(
      `INSERT INTO redirects (source_path, target_url, status_code, is_active, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        sourcePath,
        targetUrl,
        parsed.data.statusCode,
        parsed.data.isActive ? 1 : 0,
        parsed.data.notes,
        auth.session.user.id,
      ],
    )

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'redirect_create',
      entityType: 'redirect',
      entityId: res.insertId,
      summary: `Created ${parsed.data.statusCode} redirect: ${sourcePath} -> ${targetUrl}`,
    })

    invalidateRedirectsCache()
    return NextResponse.json({ id: res.insertId }, { status: 201 })
  } catch (err) {
    return apiError(err, 'Failed to create redirect rule.')
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const id = Number(body?.id || 0)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid redirect ID.' }, { status: 400 })
    }

    const parsed = redirectRuleSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid redirect rule.' },
        { status: 400 },
      )
    }

    const sourcePath = normalizePath(parsed.data.sourcePath)
    const targetUrl = parsed.data.targetUrl.trim()

    if (parsed.data.isActive) {
      const loopErr = await detectRedirectLoop(sourcePath, targetUrl, id)
      if (loopErr) {
        return NextResponse.json({ error: loopErr }, { status: 400 })
      }
    } else if (comparablePath(sourcePath) === comparablePath(targetUrl)) {
      return NextResponse.json(
        { error: 'Self-redirect detected: source path and target URL cannot be identical.' },
        { status: 400 },
      )
    }

    const pool = getDbPool()
    const [res] = await pool.execute<ResultSetHeader>(
      `UPDATE redirects
       SET source_path = ?, target_url = ?, status_code = ?, is_active = ?, notes = ?
       WHERE id = ?`,
      [
        sourcePath,
        targetUrl,
        parsed.data.statusCode,
        parsed.data.isActive ? 1 : 0,
        parsed.data.notes,
        id,
      ],
    )
    if (res.affectedRows === 0) {
      return NextResponse.json({ error: 'Redirect rule not found.' }, { status: 404 })
    }

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'redirect_update',
      entityType: 'redirect',
      entityId: id,
      summary: `Updated ${parsed.data.statusCode} redirect: ${sourcePath} -> ${targetUrl}`,
    })

    invalidateRedirectsCache()
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to update redirect rule.')
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const id = Number(body?.id || 0)
    const isActive = Boolean(body?.isActive)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid redirect ID.' }, { status: 400 })
    }

    const pool = getDbPool()
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT source_path, target_url FROM redirects WHERE id = ? LIMIT 1',
      [id],
    )
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Redirect rule not found.' }, { status: 404 })
    }

    if (isActive) {
      const loopErr = await detectRedirectLoop(
        String(rows[0].source_path),
        String(rows[0].target_url),
        id,
      )
      if (loopErr) {
        return NextResponse.json({ error: loopErr }, { status: 400 })
      }
    }

    await pool.execute('UPDATE redirects SET is_active = ? WHERE id = ?', [isActive ? 1 : 0, id])
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: isActive ? 'redirect_enable' : 'redirect_disable',
      entityType: 'redirect',
      entityId: id,
      summary: `${isActive ? 'Enabled' : 'Disabled'} redirect rule for ${String(rows[0].source_path)}.`,
    })

    invalidateRedirectsCache()
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to toggle redirect rule.')
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const id = Number(request.nextUrl.searchParams.get('id') || 0)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid redirect ID.' }, { status: 400 })
    }
    const pool = getDbPool()
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT source_path FROM redirects WHERE id = ? LIMIT 1',
      [id],
    )
    await pool.execute('DELETE FROM redirects WHERE id = ?', [id])

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'redirect_delete',
      entityType: 'redirect',
      entityId: id,
      summary: `Deleted redirect rule ${rows[0] ? String(rows[0].source_path) : `#${id}`}.`,
    })

    invalidateRedirectsCache()
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to delete redirect rule.')
  }
}
