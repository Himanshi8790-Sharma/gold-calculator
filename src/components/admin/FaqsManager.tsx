'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, Download, Pencil, Plus, Save, Trash2, X } from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  adminDangerBtnCls,
  adminGoldBtnCls,
  adminInputCls,
  adminLabelCls,
  adminSecondaryBtnCls,
  adminTextareaCls,
} from './AdminUiPrimitives'

interface FaqItem {
  id: number
  category: string
  question: string
  answer: string
  sortOrder: number
  isActive: boolean
}

const CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'home', label: 'Home Page' },
  { value: 'faq-page', label: 'FAQ Page' },
  { value: 'price-guide', label: 'Gold Price Guide' },
  { value: 'how-it-works', label: 'How It Works' },
] as const

export default function FaqsManager() {
  const [items, setItems] = useState<FaqItem[]>([])
  const [filterCat, setFilterCat] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<{
    id?: number
    category: string
    question: string
    answer: string
    isActive: boolean
  } | null>(null)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  const loadFaqs = useCallback(async () => {
    setLoading(true)
    try {
      const qs = filterCat ? `?category=${encodeURIComponent(filterCat)}` : ''
      const res = await fetch(`/api/admin/faqs${qs}`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to load FAQs.')
      setItems(data.items || [])
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Error loading FAQs.' })
    } finally {
      setLoading(false)
    }
  }, [filterCat])

  useEffect(() => {
    loadFaqs()
  }, [loadFaqs])

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    const isEdit = Boolean(editing.id)
    const res = await fetch('/api/admin/faqs', {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setFeedback({ kind: 'error', message: data.error || 'Could not save FAQ.' })
      return
    }
    setFeedback({ kind: 'success', message: isEdit ? 'FAQ updated.' : 'FAQ created.' })
    setEditing(null)
    loadFaqs()
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this FAQ question?')) return
    const res = await fetch(`/api/admin/faqs?id=${id}`, { method: 'DELETE' })
    if (res.ok) {
      setFeedback({ kind: 'success', message: 'FAQ deleted.' })
      loadFaqs()
    }
  }

  async function handleImportDefaults() {
    const res = await fetch('/api/admin/faqs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'import_defaults' }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setFeedback({ kind: 'error', message: data.error || 'Import failed.' })
      return
    }
    setFeedback({ kind: 'success', message: `Imported ${data.inserted ?? 0} existing website FAQs.` })
    loadFaqs()
  }

  async function handleMove(index: number, direction: 'up' | 'down') {
    const target = direction === 'up' ? index - 1 : index + 1
    if (target < 0 || target >= filtered.length) return
    const reordered = [...filtered]
    const [moved] = reordered.splice(index, 1)
    reordered.splice(target, 0, moved)
    await fetch('/api/admin/faqs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: reordered.map((f) => f.id) }),
    })
    loadFaqs()
  }

  const q = search.trim().toLowerCase()
  const filtered = items.filter(
    (f) => !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q),
  )

  return (
    <>
      <AdminPageHeading
        title="FAQ Management"
        description="Manage, categorize, reorder, and import website FAQs for SEO and FAQPage schema."
        actions={
          <>
            <button type="button" onClick={handleImportDefaults} className={adminSecondaryBtnCls}>
              <Download className="size-4 text-gold-dark" /> Import Existing FAQs
            </button>
            <button
              type="button"
              onClick={() =>
                setEditing({ category: filterCat || 'faq-page', question: '', answer: '', isActive: true })
              }
              className={adminGoldBtnCls}
            >
              <Plus className="size-4" /> Add FAQ
            </button>
          </>
        }
      />

      {feedback && (
        <FeedbackBanner kind={feedback.kind} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      {editing && (
        <AdminCard className="mb-6 border-gold">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-navy">
              {editing.id ? 'Edit FAQ' : 'Add New FAQ'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-muted hover:text-navy">
              <X className="size-5" />
            </button>
          </div>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={adminLabelCls}>Page / Category</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className={adminInputCls}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={editing.isActive}
                    onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  />
                  Active / Visible
                </label>
              </div>
            </div>
            <div>
              <label className={adminLabelCls}>Question *</label>
              <input
                required
                value={editing.question}
                onChange={(e) => setEditing({ ...editing, question: e.target.value })}
                className={adminInputCls}
              />
            </div>
            <div>
              <label className={adminLabelCls}>Answer *</label>
              <textarea
                required
                rows={3}
                value={editing.answer}
                onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
                className={adminTextareaCls}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className={adminSecondaryBtnCls}>
                Cancel
              </button>
              <button type="submit" className={adminGoldBtnCls}>
                <Save className="size-4" /> Save FAQ
              </button>
            </div>
          </form>
        </AdminCard>
      )}

      <AdminCard>
        <div className="mb-4 grid gap-3 sm:grid-cols-[1.5fr_1fr]">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions or answers…"
            className={adminInputCls}
          />
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className={adminInputCls}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-muted">Loading FAQs…</p>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">
            No FAQs yet. Click &ldquo;Import Existing FAQs&rdquo; or &ldquo;Add FAQ&rdquo; to begin.
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((faq, idx) => (
              <div
                key={faq.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-cream/40 p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-[10px] font-bold text-gold-dark uppercase">
                      {faq.category}
                    </span>
                    {!faq.isActive && (
                      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 uppercase">
                        Hidden
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-navy">{faq.question}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{faq.answer}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, 'up')}
                    className="rounded-lg border border-line bg-white p-1.5 text-navy hover:border-gold disabled:opacity-35"
                    aria-label="Move up"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === filtered.length - 1}
                    onClick={() => handleMove(idx, 'down')}
                    className="rounded-lg border border-line bg-white p-1.5 text-navy hover:border-gold disabled:opacity-35"
                    aria-label="Move down"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        id: faq.id,
                        category: faq.category,
                        question: faq.question,
                        answer: faq.answer,
                        isActive: faq.isActive,
                      })
                    }
                    className="rounded-lg border border-gold-border bg-white px-2.5 py-1.5 text-xs font-bold text-navy hover:border-gold"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button type="button" onClick={() => handleDelete(faq.id)} className={adminDangerBtnCls}>
                    <Trash2 className="size-3.5" />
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
