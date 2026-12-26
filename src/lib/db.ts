import mysql, { type Pool, type PoolOptions, type RowDataPacket } from 'mysql2/promise'

declare global {
  var __goldCalcMysqlPool: Pool | undefined
}

export interface DbConnectionResult {
  ok: boolean
  latencyMs: number
  error?: string
  code?: string
}

function assertServerOnly(): void {
  if (typeof window !== 'undefined') {
    throw new Error('src/lib/db.ts is server-only and cannot be imported in client components.')
  }
}

function sanitizeErrorMessage(err: unknown): { message: string; code?: string } {
  if (err && typeof err === 'object') {
    const code =
      'code' in err && typeof err.code === 'string' ? err.code : undefined
    const rawMessage =
      err instanceof Error ? err.message : 'Unknown database connection error'
    // Strip any accidental mysql:// credential strings before returning/logging.
    const safeMessage = rawMessage.replace(/mysql2?:\/\/[^\s'"]+/gi, 'mysql://[redacted]')
    return { message: safeMessage, code }
  }
  return { message: 'Unknown database connection error' }
}

function buildPoolOptions(rawUrl: string): PoolOptions {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error('Invalid DATABASE_URL format. Expected a valid mysql:// connection URL.')
  }

  if (parsed.protocol !== 'mysql:' && parsed.protocol !== 'mysql2:') {
    throw new Error('Invalid DATABASE_URL protocol. Expected mysql://.')
  }

  const database = parsed.pathname.replace(/^\/+/, '')
  if (!parsed.hostname || !database) {
    throw new Error('DATABASE_URL must include a hostname and database name.')
  }

  const port = parsed.port ? Number(parsed.port) : 3306
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error('DATABASE_URL contains an invalid port number.')
  }

  const sslParam = parsed.searchParams.get('ssl')?.toLowerCase()
  const sslModeParam = parsed.searchParams.get('ssl-mode')?.toLowerCase()
  const useSsl =
    sslParam === 'true' ||
    sslParam === '1' ||
    sslModeParam === 'required' ||
    sslModeParam === 'verify_ca' ||
    sslModeParam === 'verify_identity'

  return {
    host: parsed.hostname,
    port,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database: decodeURIComponent(database),
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 5,
    idleTimeout: 60_000,
    queueLimit: 0,
    connectTimeout: 10_000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
    ...(useSsl ? { ssl: { rejectUnauthorized: true } } : {}),
  }
}

/**
 * Returns a reusable singleton MySQL connection pool configured from Hostinger's
 * `DATABASE_URL` environment variable. Safe across Next.js hot reloads.
 */
export function getDbPool(): Pool {
  assertServerOnly()

  if (globalThis.__goldCalcMysqlPool) {
    return globalThis.__goldCalcMysqlPool
  }

  const databaseUrl = process.env.DATABASE_URL?.trim()
  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL environment variable is not set. Configure it in Hostinger or local .env.local.',
    )
  }

  const pool = mysql.createPool(buildPoolOptions(databaseUrl))
  globalThis.__goldCalcMysqlPool = pool
  return pool
}

/**
 * Verifies connectivity to the MySQL server using a lightweight ping and
 * `SELECT 1` query without creating or modifying any tables or data.
 */
export async function verifyDbConnection(): Promise<DbConnectionResult> {
  assertServerOnly()
  const startedAt = Date.now()
  let connection: Awaited<ReturnType<Pool['getConnection']>> | undefined

  try {
    const pool = getDbPool()
    connection = await pool.getConnection()
    await connection.ping()
    const [rows] = await connection.query<RowDataPacket[]>('SELECT 1 AS ok')
    const ok = Array.isArray(rows) && rows.length > 0 && Number(rows[0].ok) === 1
    return {
      ok,
      latencyMs: Date.now() - startedAt,
      ...(ok ? {} : { error: 'Unexpected response from MySQL verification query.' }),
    }
  } catch (err) {
    const { message, code } = sanitizeErrorMessage(err)
    return {
      ok: false,
      latencyMs: Date.now() - startedAt,
      error: message,
      ...(code ? { code } : {}),
    }
  } finally {
    connection?.release()
  }
}

/**
 * Gracefully closes the singleton MySQL pool (useful for standalone scripts).
 */
export async function closeDbPool(): Promise<void> {
  assertServerOnly()
  if (!globalThis.__goldCalcMysqlPool) return
  const pool = globalThis.__goldCalcMysqlPool
  globalThis.__goldCalcMysqlPool = undefined
  await pool.end()
}
