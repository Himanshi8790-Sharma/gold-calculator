import path from 'node:path'

export function getUploadDir(): string {
  const configured = process.env.UPLOAD_DIR?.trim()
  if (!configured) return path.join(process.cwd(), 'uploads')
  return path.isAbsolute(configured) ? configured : path.join(process.cwd(), configured)
}

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
])

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 // 5 MB

export function extensionForMime(mime: string): string {
  switch (mime) {
    case 'image/jpeg':
      return '.jpg'
    case 'image/png':
      return '.png'
    case 'image/webp':
      return '.webp'
    case 'image/gif':
      return '.gif'
    case 'image/svg+xml':
      return '.svg'
    default:
      return ''
  }
}
