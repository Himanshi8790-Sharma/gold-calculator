'use client'

import { useCallback, useEffect, useState } from 'react'
import { Copy, Trash2, Upload } from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  adminDangerBtnCls,
  adminGoldBtnCls,
  adminInputCls,
} from './AdminUiPrimitives'

interface MediaAsset {
  id: number
  filename: string
  originalName: string
  mimeType: string
  sizeBytes: number
  altText: string
  caption: string
  url: string
  createdAt: string
}

export default function MediaLibraryManager() {
  const [items, setItems] = useState<MediaAsset[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  const loadMedia = useCallback(async () => {
    setLoading(true)
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''
      const res = await fetch(`/api/admin/media${qs}`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to load media.')
      setItems(data.items || [])
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Error loading media.' })
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    loadMedia()
  }, [loadMedia])

  async function handleUpload(file: File | null) {
    if (!file) return
    setUploading(true)
    setFeedback(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/admin/media', { method: 'POST', body: formData })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Upload failed.')
      setFeedback({ kind: 'success', message: `Uploaded "${file.name}".` })
      loadMedia()
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Upload failed.' })
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(item: MediaAsset) {
    if (!window.confirm(`Delete "${item.originalName}"?`)) return
    const res = await fetch(`/api/admin/media?id=${item.id}`, { method: 'DELETE' })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setFeedback({ kind: 'error', message: data.error || 'Delete failed.' })
      return
    }
    setFeedback({ kind: 'success', message: `Deleted "${item.originalName}".` })
    loadMedia()
  }

  return (
    <>
      <AdminPageHeading
        title="Media Library"
        description="Upload, preview, copy URLs, and manage reusable images for blogs, pages, and social previews (max 5 MB)."
        actions={
          <label className={`${adminGoldBtnCls} cursor-pointer`}>
            <Upload className="size-4" />
            {uploading ? 'Uploading…' : 'Upload Image'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
              className="hidden"
              disabled={uploading}
              onChange={(e) => handleUpload(e.target.files?.[0] || null)}
            />
          </label>
        }
      />

      {feedback && (
        <FeedbackBanner kind={feedback.kind} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      <AdminCard>
        <div className="mb-5">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search images by filename or alt text…"
            className={`${adminInputCls} max-w-sm`}
          />
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-muted">Loading media library…</p>
        ) : items.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted">No images found.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-cream/40"
              >
                <div className="aspect-video w-full overflow-hidden bg-white">
                  <img
                    src={item.url}
                    alt={item.altText || item.originalName}
                    className="block size-full object-contain object-center"
                  />
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <p className="truncate text-xs font-bold text-navy">{item.originalName}</p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {Math.round(item.sizeBytes / 1024)} KB · {item.mimeType.replace('image/', '')}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-line">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(item.url)
                        setFeedback({ kind: 'success', message: `Copied URL: ${item.url}` })
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-navy hover:text-gold-dark"
                    >
                      <Copy className="size-3.5" /> Copy URL
                    </button>
                    <button type="button" onClick={() => handleDelete(item)} className={adminDangerBtnCls}>
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </>
  )
}
