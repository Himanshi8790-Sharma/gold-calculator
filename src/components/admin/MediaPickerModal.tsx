'use client'

import { useCallback, useEffect, useState } from 'react'
import { Check, Upload, X } from 'lucide-react'
import { adminGoldBtnCls, adminInputCls } from './AdminUiPrimitives'

interface MediaItem {
  id: number
  filename: string
  originalName: string
  altText: string
  url: string
  sizeBytes: number
}

export default function MediaPickerModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean
  onClose: () => void
  onSelect: (item: { url: string; altText: string }) => void
}) {
  const [items, setItems] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const loadMedia = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''
      const res = await fetch(`/api/admin/media${qs}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to load media.')
      setItems(data.items || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load media.')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    if (open) loadMedia()
  }, [open, loadMedia])

  async function handleUpload(file: File | null) {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/admin/media', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed.')
      onSelect({ url: data.url, altText: data.altText || '' })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/65 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-gold-border bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-base font-extrabold text-navy">Select or Upload Media</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-cream hover:text-navy"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-line bg-cream/50 px-5 py-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search images by name or alt text…"
            className={`${adminInputCls} h-10 flex-1`}
          />
          <label className={`${adminGoldBtnCls} cursor-pointer min-h-10 text-xs`}>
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
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {error && <p className="mb-3 text-sm font-medium text-red-700">{error}</p>}
          {loading ? (
            <p className="py-12 text-center text-sm text-muted">Loading media library…</p>
          ) : items.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted">No images found.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect({ url: item.url, altText: item.altText })
                    onClose()
                  }}
                  className="group relative overflow-hidden rounded-xl border border-line bg-cream text-left transition-all hover:border-gold hover:shadow-md"
                >
                  <div className="aspect-video w-full overflow-hidden bg-navy-deep/5">
                    <img
                      src={item.url}
                      alt={item.altText || item.originalName}
                      className="size-full object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                  <p className="truncate px-2.5 py-2 text-[11px] font-semibold text-navy">
                    {item.originalName}
                  </p>
                  <span className="absolute top-2 right-2 hidden size-6 place-items-center rounded-full bg-gold text-navy-deep group-hover:grid">
                    <Check className="size-3.5" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
