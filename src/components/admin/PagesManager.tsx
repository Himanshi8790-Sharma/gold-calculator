'use client'

import { useCallback, useEffect, useState } from 'react'
import { ExternalLink, Plus, Save, Trash2 } from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  StatusBadge,
  adminGoldBtnCls,
  adminInputCls,
  adminLabelCls,
  adminTextareaCls,
} from './AdminUiPrimitives'

interface CmsSection {
  key: string
  heading: string
  body: string
}

interface CmsPageItem {
  id: number
  pageKey: string
  title: string
  routePath: string
  heroLabel: string
  heroHeading: string
  heroDescription: string
  sections: CmsSection[]
  status: 'published' | 'draft'
  updatedAt: string
}

export default function PagesManager() {
  const [pages, setPages] = useState<CmsPageItem[]>([])
  const [selected, setSelected] = useState<CmsPageItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  const loadPages = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/pages')
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to load pages.')
      const list = (data.items || []) as CmsPageItem[]
      setPages(list)
      setSelected((prev) => (prev ? list.find((p) => p.id === prev.id) || list[0] || null : list[0] || null))
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Error loading pages.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPages()
  }, [loadPages])

  async function handleSave() {
    if (!selected) return
    setSaving(true)
    setFeedback(null)
    try {
      const res = await fetch(`/api/admin/pages/${selected.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: selected.title,
          heroLabel: selected.heroLabel,
          heroHeading: selected.heroHeading,
          heroDescription: selected.heroDescription,
          sections: selected.sections,
          status: selected.status,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to save page.')
      setFeedback({ kind: 'success', message: `Saved content for "${selected.title}".` })
      loadPages()
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <AdminPageHeading
        title="Page Management"
        description="Manage hero labels, headings, descriptions, and structured sections without altering existing layouts."
      />

      {feedback && (
        <FeedbackBanner kind={feedback.kind} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      {loading ? (
        <p className="py-12 text-center text-sm text-muted">Loading website pages…</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          <AdminCard className="p-3 sm:p-4">
            <h2 className="mb-3 px-2 text-xs font-bold tracking-[0.08em] text-muted uppercase">
              Website Pages ({pages.length})
            </h2>
            <ul className="space-y-1">
              {pages.map((p) => {
                const active = selected?.id === p.id
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => setSelected({ ...p })}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                        active
                          ? 'bg-navy text-white'
                          : 'text-navy hover:bg-cream'
                      }`}
                    >
                      <span className="truncate font-semibold">{p.title}</span>
                      <span className={`shrink-0 text-[10px] font-mono ${active ? 'text-gold-light' : 'text-muted'}`}>
                        {p.routePath}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </AdminCard>

          {selected && (
            <AdminCard className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg font-extrabold text-navy">{selected.title}</h2>
                    <StatusBadge status={selected.status} />
                  </div>
                  <a
                    href={selected.routePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-gold-dark hover:underline"
                  >
                    {selected.routePath} <ExternalLink className="size-3" />
                  </a>
                </div>
                <button type="button" onClick={handleSave} disabled={saving} className={adminGoldBtnCls}>
                  <Save className="size-4" /> {saving ? 'Saving…' : 'Save Page'}
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={adminLabelCls}>Page Title</label>
                  <input
                    value={selected.title}
                    onChange={(e) => setSelected({ ...selected, title: e.target.value })}
                    className={adminInputCls}
                  />
                </div>
                <div>
                  <label className={adminLabelCls}>Status</label>
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      setSelected({ ...selected, status: e.target.value as 'published' | 'draft' })
                    }
                    className={adminInputCls}
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={adminLabelCls}>Hero Kicker / Label</label>
                  <input
                    value={selected.heroLabel}
                    onChange={(e) => setSelected({ ...selected, heroLabel: e.target.value })}
                    className={adminInputCls}
                  />
                </div>
                <div>
                  <label className={adminLabelCls}>Hero Heading (H1)</label>
                  <input
                    value={selected.heroHeading}
                    onChange={(e) => setSelected({ ...selected, heroHeading: e.target.value })}
                    className={adminInputCls}
                  />
                </div>
              </div>

              <div>
                <label className={adminLabelCls}>Hero Description / Subtext</label>
                <textarea
                  rows={3}
                  value={selected.heroDescription}
                  onChange={(e) => setSelected({ ...selected, heroDescription: e.target.value })}
                  className={adminTextareaCls}
                />
              </div>

              <div className="border-t border-line pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-navy">Structured Page Sections</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSelected({
                        ...selected,
                        sections: [
                          ...selected.sections,
                          { key: `section-${selected.sections.length + 1}`, heading: '', body: '' },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-gold-dark hover:underline"
                  >
                    <Plus className="size-3.5" /> Add Section
                  </button>
                </div>
                {selected.sections.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-gold-border bg-cream/50 px-4 py-5 text-center text-xs text-muted">
                    No custom override sections saved yet. Existing page layout sections remain preserved.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selected.sections.map((sec, idx) => (
                      <div key={idx} className="rounded-xl border border-line bg-cream/40 p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            value={sec.key}
                            onChange={(e) => {
                              const next = [...selected.sections]
                              next[idx] = { ...next[idx], key: e.target.value }
                              setSelected({ ...selected, sections: next })
                            }}
                            placeholder="section-key"
                            className={`${adminInputCls} h-9 max-w-[200px] font-mono text-xs`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setSelected({
                                ...selected,
                                sections: selected.sections.filter((_, i) => i !== idx),
                              })
                            }
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                        <input
                          value={sec.heading}
                          onChange={(e) => {
                            const next = [...selected.sections]
                            next[idx] = { ...next[idx], heading: e.target.value }
                            setSelected({ ...selected, sections: next })
                          }}
                          placeholder="Section Heading"
                          className={adminInputCls}
                        />
                        <textarea
                          rows={2}
                          value={sec.body}
                          onChange={(e) => {
                            const next = [...selected.sections]
                            next[idx] = { ...next[idx], body: e.target.value }
                            setSelected({ ...selected, sections: next })
                          }}
                          placeholder="Section content text"
                          className={adminTextareaCls}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </AdminCard>
          )}
        </div>
      )}
    </>
  )
}
