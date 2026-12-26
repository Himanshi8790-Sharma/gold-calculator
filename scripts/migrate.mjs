import fs from 'node:fs'
import path from 'node:path'
import mysql from 'mysql2/promise'

function loadDotEnvIfNeeded() {
  const envPath = path.join(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex <= 0) continue
    const key = trimmed.slice(0, eqIndex).trim()
    const rawValue = trimmed.slice(eqIndex + 1).trim()
    const value = rawValue.replace(/^['"]|['"]$/g, '')
    // Never overwrite existing environment variables (e.g. Hostinger DATABASE_URL)
    if (!(key in process.env)) {
      process.env[key] = value
    }
  }
}

function buildConnectionConfig(rawUrl) {
  const parsed = new URL(rawUrl)
  if (parsed.protocol !== 'mysql:' && parsed.protocol !== 'mysql2:') {
    throw new Error('DATABASE_URL must start with mysql:// or mysql2://')
  }
  const database = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''))
  if (!parsed.hostname || !database) {
    throw new Error('DATABASE_URL must include hostname and database name')
  }
  const sslParam = parsed.searchParams.get('ssl')?.toLowerCase()
  const sslMode = parsed.searchParams.get('ssl-mode')?.toLowerCase()
  const useSsl =
    sslParam === 'true' ||
    sslParam === '1' ||
    sslMode === 'required' ||
    sslMode === 'verify_ca' ||
    sslMode === 'verify_identity'

  return {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database,
    multipleStatements: true,
    ...(useSsl ? { ssl: { rejectUnauthorized: true } } : {}),
  }
}

async function runMigrations() {
  loadDotEnvIfNeeded()
  const databaseUrl = process.env.DATABASE_URL?.trim()
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set. Set it in Hostinger env vars or local .env.')
  }

  const migrationsDir = path.join(process.cwd(), 'database', 'migrations')
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  if (files.length === 0) {
    console.log('No SQL migration files found.')
    return
  }

  const connection = await mysql.createConnection(buildConnectionConfig(databaseUrl))
  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(64) NOT NULL PRIMARY KEY,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `)

    const [appliedRows] = await connection.query('SELECT version FROM schema_migrations')
    const applied = new Set(appliedRows.map((r) => r.version))

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`Skipping already applied migration: ${file}`)
        continue
      }
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
      console.log(`Applying migration: ${file}`)
      await connection.query(sql)
      await connection.execute('INSERT INTO schema_migrations (version) VALUES (?)', [file])
      console.log(`Applied migration: ${file}`)
    }

    console.log('All migrations completed successfully.')
  } finally {
    await connection.end()
  }
}

runMigrations().catch((err) => {
  const message =
    err instanceof Error
      ? err.message.replace(/mysql2?:\/\/[^\s'"]+/gi, 'mysql://[redacted]')
      : 'Migration failed'
  console.error('Migration error:', message)
  process.exit(1)
})
