'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { ExternalLink, Plus, Trash2 } from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  StatusBadge,
  adminDangerBtnCls,
  adminGoldBtnCls,
  adminInputCls,
  adminLabelCls,
  adminPrimaryBtnCls,
  adminTextareaCls,
} from './AdminUiPrimitives'

interface Backlink {
  id: number
  sourceUrl: string
  referringDomain: string
  targetUrl: string
  anchorText: string
  linkType: string
  status: string
  domainRating: number | null
  contactEmail: string
  notes: string
  acquiredAt: string | null
}

interface SeoActivity {
  id: number
  activityType: string
  title: string
  targetUrl: string
  externalUrl: string
  status: string
  notes: string
  activityDate: string | null
}

export default function OffPageManager() {
  const [tab, setTab] = useState<'backlinks' | 'activities'>('backlinks')
  const [backlinks, setBacklinks] = useState<Backlink[]>([])
  const [activities, setActivities] = useState<SeoActivity[]>([])
  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  const [blForm, setBlForm] = useState({
    sourceUrl: '',
    targetUrl: 'https://goldscalculator.us.com/',
    anchorText: '',
    linkType: 'dofollow',
    status: 'prospect',
    domainRating: '',
    contactEmail: '',
    notes: '',
  })

  const [actForm, setActForm] = useState({
    activityType: 'outreach',
    title: '',
    targetUrl: '',
    externalUrl: '',
    status: 'planned',
    notes: '',
    activityDate: '',
  })

  const loadBacklinks = useCallback(async () => {
    const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''
    const res = await fetch(`/api/admin/backlinks${qs}`)
    const data = await res.json().catch(() => ({}))
    if (res.ok) setBacklinks(data.items || [])
  }, [search])

  const loadActivities = useCallback(async () => {
    const res = await fetch('/api/admin/seo-activities')
    const data = await res.json().catch(() => ({}))
    if (res.ok) setActivities(data.items || [])
  }, [])

  useEffect(() => {
    loadBacklinks()
  }, [loadBacklinks])

  useEffect(() => {
    loadActivities()
  }, [loadActivities])

  async function addBacklink(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/admin/backlinks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...blForm,
        domainRating: blForm.domainRating ? Number(blForm.domainRating) : null,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setFeedback({ kind: 'error', message: data.error || 'Could not add backlink.' })
      return
    }
    setBlForm({
      sourceUrl: '',
      targetUrl: 'https://goldscalculator.us.com/',
      anchorText: '',
      linkType: 'dofollow',
      status: 'prospect',
      domainRating: '',
      contactEmail: '',
      notes: '',
    })
    setFeedback({ kind: 'success', message: 'Backlink record added.' })
    loadBacklinks()
  }

  async function deleteBacklink(id: number) {
    if (!window.confirm('Delete this backlink record?')) return
    const res = await fetch(`/api/admin/backlinks/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setFeedback({ kind: 'success', message: 'Backlink deleted.' })
      loadBacklinks()
    }
  }

  async function addActivity(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/admin/seo-activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(actForm),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setFeedback({ kind: 'error', message: data.error || 'Could not log activity.' })
      return
    }
    setActForm({
      activityType: 'outreach',
      title: '',
      targetUrl: '',
      externalUrl: '',
      status: 'planned',
      notes: '',
      activityDate: '',
    })
    setFeedback({ kind: 'success', message: 'SEO activity logged.' })
    loadActivities()
  }

  async function deleteActivity(id: number) {
    if (!window.confirm('Delete this activity?')) return
    const res = await fetch(`/api/admin/seo-activities?id=${id}`, { method: 'DELETE' })
    if (res.ok) loadActivities()
  }

  return (
    <>
      <AdminPageHeading
        title="Off-Page SEO Tracker"
        description="Track backlinks, referring domains, link-building outreach, guest posts, and SEO activity notes."
      />

      {feedback && (
        <FeedbackBanner kind={feedback.kind} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      <div className="mb-5 flex gap-2">
        <button
          type="button"
          onClick={() => setTab('backlinks')}
          className={`rounded-xl px-4 py-2 text-sm font-bold ${
            tab === 'backlinks' ? 'bg-navy text-white' : 'border border-gold-border bg-white text-navy'
          }`}
        >
          Backlinks ({backlinks.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('activities')}
          className={`rounded-xl px-4 py-2 text-sm font-bold ${
            tab === 'activities' ? 'bg-navy text-white' : 'border border-gold-border bg-white text-navy'
          }`}
        >
          Link-Building &amp; Notes ({activities.length})
        </button>
      </div>

      {tab === 'backlinks' ? (
        <div className="space-y-6">
          <AdminCard>
            <h2 className="mb-4 text-base font-extrabold text-navy">Add Backlink / Referring Domain</h2>
            <form onSubmit={addBacklink} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className={adminLabelCls}>Source URL *</label>
                <input
                  required
                  value={blForm.sourceUrl}
                  onChange={(e) => setBlForm({ ...blForm, sourceUrl: e.target.value })}
                  placeholder="https://example.com/article"
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Target URL *</label>
                <input
                  required
                  value={blForm.targetUrl}
                  onChange={(e) => setBlForm({ ...blForm, targetUrl: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Anchor Text</label>
                <input
                  value={blForm.anchorText}
                  onChange={(e) => setBlForm({ ...blForm, anchorText: e.target.value })}
                  placeholder="gold calculator"
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Link Type</label>
                <select
                  value={blForm.linkType}
                  onChange={(e) => setBlForm({ ...blForm, linkType: e.target.value })}
                  className={adminInputCls}
                >
                  <option value="dofollow">dofollow</option>
                  <option value="nofollow">nofollow</option>
                  <option value="sponsored">sponsored</option>
                  <option value="ugc">ugc</option>
                </select>
              </div>
              <div>
                <label className={adminLabelCls}>Status</label>
                <select
                  value={blForm.status}
                  onChange={(e) => setBlForm({ ...blForm, status: e.target.value })}
                  className={adminInputCls}
                >
                  <option value="prospect">Prospect</option>
                  <option value="active">Active</option>
                  <option value="lost">Lost</option>
                  <option value="broken">Broken</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className={adminLabelCls}>Domain Rating (0–100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={blForm.domainRating}
                  onChange={(e) => setBlForm({ ...blForm, domainRating: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <div className="md:col-span-2">
                <label className={adminLabelCls}>Notes</label>
                <input
                  value={blForm.notes}
                  onChange={(e) => setBlForm({ ...blForm, notes: e.target.value })}
                  placeholder="Outreach contact, placement date, or follow-up reminder"
                  className={adminInputCls}
                />
              </div>
              <div className="flex items-end">
                <button type="submit" className={`${adminGoldBtnCls} w-full`}>
                  <Plus className="size-4" /> Add Backlink
                </button>
              </div>
            </form>
          </AdminCard>

          <AdminCard>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-navy">Tracked Backlinks</h2>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search domain, anchor, or URL…"
                className={`${adminInputCls} h-10 max-w-xs`}
              />
            </div>
            {backlinks.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted">No backlink records yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
                      <th className="pb-2.5 pr-3">Domain</th>
                      <th className="pb-2.5 pr-3">Anchor</th>
                      <th className="pb-2.5 pr-3">Type / DR</th>
                      <th className="pb-2.5 pr-3">Status</th>
                      <th className="pb-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {backlinks.map((b) => (
                      <tr key={b.id} className="hover:bg-cream/40">
                        <td className="py-3 pr-3">
                          <a
                            href={b.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-navy hover:text-gold-dark"
                          >
                            {b.referringDomain} <ExternalLink className="size-3" />
                          </a>
                          <p className="max-w-xs truncate text-xs text-muted">{b.targetUrl}</p>
                        </td>
                        <td className="py-3 pr-3 text-xs text-muted">{b.anchorText || '—'}</td>
                        <td className="py-3 pr-3 text-xs font-semibold text-navy">
                          {b.linkType} {b.domainRating != null ? `· DR ${b.domainRating}` : ''}
                        </td>
                        <td className="py-3 pr-3">
                          <StatusBadge status={b.status} />
                        </td>
                        <td className="py-3 text-right">
                          <button type="button" onClick={() => deleteBacklink(b.id)} className={adminDangerBtnCls}>
                            <Trash2 className="size-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminCard>
        </div>
      ) : (
        <div className="space-y-6">
          <AdminCard>
            <h2 className="mb-4 text-base font-extrabold text-navy">Log Off-Page Activity / Report Note</h2>
            <form onSubmit={addActivity} className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={adminLabelCls}>Title *</label>
                <input
                  required
                  value={actForm.title}
                  onChange={(e) => setActForm({ ...actForm, title: e.target.value })}
                  placeholder="Guest post pitch sent to Finance Blog"
                  className={adminInputCls}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={adminLabelCls}>Type</label>
                  <select
                    value={actForm.activityType}
                    onChange={(e) => setActForm({ ...actForm, activityType: e.target.value })}
                    className={adminInputCls}
                  >
                    <option value="outreach">Outreach</option>
                    <option value="guest_post">Guest Post</option>
                    <option value="directory">Directory</option>
                    <option value="pr">PR</option>
                    <option value="audit">Audit</option>
                    <option value="note">Note</option>
                  </select>
                </div>
                <div>
                  <label className={adminLabelCls}>Status</label>
                  <select
                    value={actForm.status}
                    onChange={(e) => setActForm({ ...actForm, status: e.target.value })}
                    className={adminInputCls}
                  >
                    <option value="planned">Planned</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={adminLabelCls}>Date</label>
                <input
                  type="date"
                  value={actForm.activityDate}
                  onChange={(e) => setActForm({ ...actForm, activityDate: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>External URL</label>
                <input
                  value={actForm.externalUrl}
                  onChange={(e) => setActForm({ ...actForm, externalUrl: e.target.value })}
                  placeholder="https://..."
                  className={adminInputCls}
                />
              </div>
              <div className="md:col-span-2">
                <label className={adminLabelCls}>Notes</label>
                <textarea
                  rows={2}
                  value={actForm.notes}
                  onChange={(e) => setActForm({ ...actForm, notes: e.target.value })}
                  className={adminTextareaCls}
                />
              </div>
              <div>
                <button type="submit" className={adminPrimaryBtnCls}>
                  <Plus className="size-4" /> Log Activity
                </button>
              </div>
            </form>
          </AdminCard>

          <AdminCard>
            <h2 className="mb-4 text-base font-extrabold text-navy">Activity Log &amp; Reports</h2>
            {activities.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted">No activities logged yet.</p>
            ) : (
              <div className="space-y-3">
                {activities.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-cream/40 p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-gold-soft px-2 py-0.5 text-[10px] font-bold text-gold-dark uppercase">
                          {a.activityType.replace('_', ' ')}
                        </span>
                        <StatusBadge status={a.status} />
                        {a.activityDate && <span className="text-xs text-muted">{a.activityDate}</span>}
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-navy">{a.title}</h3>
                      {a.notes && <p className="mt-1 text-xs text-muted">{a.notes}</p>}
                    </div>
                    <button type="button" onClick={() => deleteActivity(a.id)} className={adminDangerBtnCls}>
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>
      )}
    </>
  )
}
