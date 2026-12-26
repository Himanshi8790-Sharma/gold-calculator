import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { NextResponse, type NextRequest } from 'next/server'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import {
  ALLOWED_IMAGE_MIMES,
  MAX_UPLOAD_BYTES,
  extensionForMime,
  getUploadDir,
} from '@/lib/admin/mediaConfig'
import { mediaUpdateSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const search = (request.nextUrl.searchParams.get('search') || '').trim()
    const pool = getDbPool()
    const [rows] = await pool.execute<RowDataPacket[]>(
      search
        ? 'SELECT * FROM media_assets WHERE original_name LIKE ? OR alt_text LIKE ? ORDER BY created_at DESC'
        : 'SELECT * FROM media_assets ORDER BY created_at DESC',
      search ? [`%${search}%`, `%${search}%`] : [],
    )
    return NextResponse.json({
      items: rows.map((r) => ({
        id: Number(r.id),
        filename: String(r.filename),
        originalName: String(r.original_name),
        mimeType: String(r.mime_type),
        sizeBytes: Number(r.size_bytes || 0),
        altText: String(r.alt_text || ''),
        caption: String(r.caption || ''),
        url: String(r.url),
        createdAt: new Date(r.created_at).toISOString(),
      })),
    })
  } catch (err) {
    return apiError(err, 'Failed to load media library.')
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const formData = await request.formData()
    const file = formData.get('file') ?? formData.get('upload')
    const altText = String(formData.get('altText') || '').trim().slice(0, 255)
    const caption = String(formData.get('caption') || '').trim().slice(0, 500)

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 })
    }
    if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Allowed: JPG, PNG, WebP, GIF, SVG.' },
        { status: 400 },
      )
    }
    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'Image size must be between 1 byte and 5 MB.' },
        { status: 400 },
      )
    }

    const ext = extensionForMime(file.type)
    const baseName = file.name
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'image'
    const uniqueFilename = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${baseName}${ext}`

    const uploadDir = getUploadDir()
    await fs.mkdir(uploadDir, { recursive: true })

    const buffer = Buffer.from(await file.arrayBuffer())
    const targetPath = path.join(uploadDir, uniqueFilename)
    await fs.writeFile(targetPath, buffer)

    const publicUrl = `/api/media/${uniqueFilename}`
    const pool = getDbPool()
    const [res] = await pool.execute<ResultSetHeader>(
      `INSERT INTO media_assets (
        filename, original_name, mime_type, size_bytes, alt_text, caption, storage_path, url, uploaded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        uniqueFilename,
        file.name.slice(0, 255),
        file.type,
        file.size,
        altText || baseName.replace(/-/g, ' '),
        caption,
        targetPath,
        publicUrl,
        auth.session.user.id,
      ],
    )

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'media_upload',
      entityType: 'media',
      entityId: res.insertId,
      summary: `Uploaded image "${file.name}".`,
    })

    // Return `url` (compatible with CKEditor 5 custom upload adapter & media UI)
    return NextResponse.json(
      {
        id: res.insertId,
        filename: uniqueFilename,
        originalName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        altText: altText || baseName.replace(/-/g, ' '),
        url: publicUrl,
      },
      { status: 201 },
    )
  } catch (err) {
    return apiError(err, 'Failed to upload image.')
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const id = Number(body?.id || 0)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid media ID.' }, { status: 400 })
    }
    const parsed = mediaUpdateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid metadata.' }, { status: 400 })
    }
    const pool = getDbPool()
    await pool.execute('UPDATE media_assets SET alt_text = ?, caption = ? WHERE id = ?', [
      parsed.data.altText,
      parsed.data.caption,
      id,
    ])
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to update media metadata.')
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const id = Number(request.nextUrl.searchParams.get('id') || 0)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid media ID.' }, { status: 400 })
    }

    const pool = getDbPool()
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT filename, storage_path, url FROM media_assets WHERE id = ? LIMIT 1',
      [id],
    )
    if (!rows[0]) {
      return NextResponse.json({ error: 'Media asset not found.' }, { status: 404 })
    }

    // Only unlink files inside the upload dir (never delete bundled public/ theme assets)
    const url = String(rows[0].url)
    if (url.startsWith('/api/media/')) {
      const safePath = path.join(getUploadDir(), path.basename(String(rows[0].filename)))
      await fs.unlink(safePath).catch(() => null)
    }

    await pool.execute('DELETE FROM media_assets WHERE id = ?', [id])
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'media_delete',
      entityType: 'media',
      entityId: id,
      summary: `Deleted media asset "${String(rows[0].filename)}".`,
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to delete media asset.')
  }
}
