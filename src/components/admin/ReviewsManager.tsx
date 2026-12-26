'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Check, Pencil, Plus, Save, Star, Trash2, X } from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  StatusBadge,
  adminDangerBtnCls,
  adminGoldBtnCls,
  adminInputCls,
  adminLabelCls,
  adminSecondaryBtnCls,
  adminTextareaCls,
} from './AdminUiPrimitives'

interface ReviewItem {
  id: number
  reviewerName: string
  reviewerRole: string
  rating: number
  title: string
  content: string
  status: 'pending' | 'approved' | 'rejected'
  featured: boolean
  createdAt: string
}

interface ReviewCounts {
  total: number
  pending: number
  approved: number
  rejected: number
  featured: number
}

const EMPTY_FORM = {
  reviewerName: '',
  reviewerRole: '',
  rating: 5,
  title: '',
  content: '',
  status: 'pending' as 'pending' | 'approved' | 'rejected',
  featured: false,
}

export default function ReviewsManager() {
  const [items, setItems] = useState<ReviewItem[]>([])
  const [counts, setCounts] = useState<ReviewCounts>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    featured: 0,
  })
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(
    null,
  )

  const loadReviews = useCallback(async (st = statusFilter, q = search) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (st !== 'all') params.set('status', st)
      if (q.trim()) params.set('search', q.trim())
      const res = await fetch(`/api/admin/reviews?${params.toString()}`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to load reviews.')
      setItems(data.items || [])
      if (data.counts) setCounts(data.counts)
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Load failed.' })
    } finally {
      setLoading(false)
    }
  }, [statusFilter, search])

  useEffect(() => {
    loadReviews('all', '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/reviews', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingId ? { id: editingId, ...form } : form),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not save review.')
      setFeedback({
        kind: 'success',
        message: editingId ? 'Review updated.' : 'Review created.',
      })
      setEditingId(null)
      setForm(EMPTY_FORM)
      setShowForm(false)
      await loadReviews()
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSaving(false)
    }
  }

  async function patchReview(id: number, payload: { status?: string; featured?: boolean }) {
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...payload }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Moderation update failed.')
      await loadReviews()
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Update failed.' })
    }
  }

  async function handleDelete(item: ReviewItem) {
    if (!window.confirm(`Delete review by "${item.reviewerName}"?`)) return
    setFeedback(null)
    try {
      const res = await fetch(`/api/admin/reviews?id=${item.id}`, { method: 'DELETE' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not delete review.')
      setFeedback({ kind: 'success', message: 'Review deleted.' })
      await loadReviews()
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    }
  }

  return (
    <>
      <AdminPageHeading
        title="Reviews Moderation"
        description="Admin-only testimonial and review management. Approve, reject, feature, edit, or delete records stored in MySQL."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingId(null)
              setForm(EMPTY_FORM)
              setShowForm((prev) => !prev)
            }}
            className={adminGoldBtnCls}
          >
            {showForm ? <X className="size-4" /> : <Plus className="size-4" />}
            {showForm ? 'Close Form' : 'Add Review'}
          </button>
        }
      />

      {feedback && (
        <FeedbackBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Create / Edit Form */}
      {showForm && (
        <AdminCard className="mb-6">
          <h2 className="mb-4 text-base font-extrabold text-navy">
            {editingId ? 'Edit Review' : 'Add New Review'}
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className={adminLabelCls}>Reviewer Name</label>
                <input
                  required
                  value={form.reviewerName}
                  onChange={(e) => setForm({ ...form, reviewerName: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Role / Location</label>
                <input
                  value={form.reviewerRole}
                  onChange={(e) => setForm({ ...form, reviewerRole: e.target.value })}
                  placeholder="Jewelry Buyer, TX"
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Rating</label>
                <select
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                  className={adminInputCls}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Star{n > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={adminLabelCls}>Status</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as 'pending' | 'approved' | 'rejected',
                    })
                  }
                  className={adminInputCls}
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            <div>
              <label className={adminLabelCls}>Headline (Optional)</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Accurate US spot conversion"
                className={adminInputCls}
              />
            </div>

            <div>
              <label className={adminLabelCls}>Review Content</label>
              <textarea
                required
                rows={3}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className={adminTextareaCls}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-navy">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="size-4 accent-gold-dark"
                />
                Mark as Featured
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setEditingId(null)
                  }}
                  className={adminSecondaryBtnCls}
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className={adminGoldBtnCls}>
                  <Save className="size-4" />
                  {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Review'}
                </button>
              </div>
            </div>
          </form>
        </AdminCard>
      )}

      {/* Filter Tabs + List */}
      <AdminCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', `All (${counts.total})`],
                ['pending', `Pending (${counts.pending})`],
                ['approved', `Approved (${counts.approved})`],
                ['rejected', `Rejected (${counts.rejected})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStatusFilter(key)
                  loadReviews(key, search)
                }}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  statusFilter === key
                    ? 'border-navy bg-navy text-white'
                    : 'border-line bg-cream/60 text-navy hover:border-gold'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') loadReviews(statusFilter, search)
              }}
              placeholder="Search reviews…"
              className={`${adminInputCls} w-56`}
            />
            <button
              type="button"
              onClick={() => loadReviews(statusFilter, search)}
              className={adminSecondaryBtnCls}
            >
              Search
            </button>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-muted">Loading reviews…</p>
        ) : items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line py-10 text-center text-sm text-muted">
            No reviews found for this filter. Use &ldquo;Add Review&rdquo; to create your first record.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-line bg-cream/30 p-4 transition-colors hover:border-gold-border"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-extrabold text-navy">{item.reviewerName}</p>
                      {item.reviewerRole && (
                        <span className="text-xs text-muted">· {item.reviewerRole}</span>
                      )}
                      <StatusBadge status={item.status} />
                      {item.featured && (
                        <span className="rounded-full border border-gold bg-gold-soft px-2 py-0.5 text-[10px] font-bold text-gold-dark uppercase">
                          Featured
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-0.5 text-gold-dark">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`size-3.5 ${i < item.rating ? 'fill-gold text-gold' : 'text-line'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-muted">
                    {new Date(item.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                {item.title && (
                  <p className="mt-2.5 text-sm font-bold text-navy">{item.title}</p>
                )}
                <p className="mt-1 text-sm leading-relaxed text-muted">{item.content}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3">
                  {item.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => patchReview(item.id, { status: 'approved' })}
                      className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                    >
                      <Check className="size-3.5" /> Approve
                    </button>
                  )}
                  {item.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => patchReview(item.id, { status: 'rejected' })}
                      className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3 text-xs font-bold text-amber-800 hover:bg-amber-100"
                    >
                      <X className="size-3.5" /> Reject
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => patchReview(item.id, { featured: !item.featured })}
                    className={adminSecondaryBtnCls}
                  >
                    <Star className={`size-3.5 ${item.featured ? 'fill-gold text-gold' : ''}`} />
                    {item.featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id)
                      setForm({
                        reviewerName: item.reviewerName,
                        reviewerRole: item.reviewerRole,
                        rating: item.rating,
                        title: item.title,
                        content: item.content,
                        status: item.status,
                        featured: item.featured,
                      })
                      setShowForm(true)
                    }}
                    className={adminSecondaryBtnCls}
                  >
                    <Pencil className="size-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className={adminDangerBtnCls}
                  >
                    <Trash2 className="size-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>
    </>
  )
}
