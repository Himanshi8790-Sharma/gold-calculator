'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  ExternalLink,
  FileCode2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  adminDangerBtnCls,
  adminGoldBtnCls,
  adminInputCls,
  adminLabelCls,
  adminPrimaryBtnCls,
  adminSecondaryBtnCls,
  adminTextareaCls,
} from './AdminUiPrimitives'

interface RedirectRule {
  id: number
  sourcePath: string
  targetUrl: string
  statusCode: 301 | 308
  isActive: boolean
  notes: string
  updatedAt: string
}

interface SitemapEntry {
  url: string
  priority: number
  changeFrequency: string
  lastModified: string | null
}

const EMPTY_FORM = {
  sourcePath: '',
  targetUrl: '',
  statusCode: 301 as 301 | 308,
  isActive: true,
  notes: '',
}

export default function TechnicalSeoManager() {
  const [redirects, setRedirects] = useState<RedirectRule[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [search, setSearch] = useState('')
  const [savingRule, setSavingRule] = useState(false)

  const [robotsDisallowText, setRobotsDisallowText] = useState('')
  const [mandatoryDisallow, setMandatoryDisallow] = useState<string[]>(['/api/', '/admin/'])
  const [sitemapAutoUpdate, setSitemapAutoUpdate] = useState(true)
  const [robotsTxtPreview, setRobotsTxtPreview] = useState('')
  const [sitemapUrls, setSitemapUrls] = useState<SitemapEntry[]>([])
  const [sitemapUrl, setSitemapUrl] = useState('https://goldscalculator.us.com/sitemap.xml')
  const [robotsUrl, setRobotsUrl] = useState('https://goldscalculator.us.com/robots.txt')
  const [savingTech, setSavingTech] = useState(false)

  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(
    null,
  )

  const loadRedirects = useCallback(async (q = search) => {
    const qs = q.trim() ? `?search=${encodeURIComponent(q.trim())}` : ''
    const res = await fetch(`/api/admin/redirects${qs}`)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'Failed to load redirects.')
    setRedirects(data.items || [])
  }, [search])

  const loadTechnicalSeo = useCallback(async () => {
    const res = await fetch('/api/admin/technical-seo')
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'Failed to load technical SEO settings.')
    setMandatoryDisallow(data.mandatoryDisallow || ['/api/', '/admin/'])
    setRobotsDisallowText((data.robotsDisallowPaths || []).join('\n'))
    setSitemapAutoUpdate(data.sitemapAutoUpdate !== false)
    setRobotsTxtPreview(data.robotsTxtPreview || '')
    setSitemapUrls(data.sitemapUrls || [])
    if (data.sitemapUrl) setSitemapUrl(data.sitemapUrl)
    if (data.robotsUrl) setRobotsUrl(data.robotsUrl)
  }, [])

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      await Promise.all([loadRedirects(''), loadTechnicalSeo()])
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Load failed.' })
    } finally {
      setLoading(false)
    }
  }, [loadRedirects, loadTechnicalSeo])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  async function handleSaveRule(e: FormEvent) {
    e.preventDefault()
    setSavingRule(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/redirects', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingId ? { id: editingId, ...form } : form),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not save redirect rule.')
      setFeedback({
        kind: 'success',
        message: editingId ? 'Redirect rule updated.' : 'Redirect rule created.',
      })
      setEditingId(null)
      setForm(EMPTY_FORM)
      await loadRedirects()
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSavingRule(false)
    }
  }

  async function handleToggleActive(rule: RedirectRule) {
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/redirects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: rule.id, isActive: !rule.isActive }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not update redirect status.')
      await loadRedirects()
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Update failed.' })
    }
  }

  async function handleDeleteRule(rule: RedirectRule) {
    if (!window.confirm(`Delete redirect rule "${rule.sourcePath}"?`)) return
    setFeedback(null)
    try {
      const res = await fetch(`/api/admin/redirects?id=${rule.id}`, { method: 'DELETE' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not delete redirect rule.')
      setFeedback({ kind: 'success', message: 'Redirect rule deleted.' })
      if (editingId === rule.id) {
        setEditingId(null)
        setForm(EMPTY_FORM)
      }
      await loadRedirects()
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Delete failed.' })
    }
  }

  async function handleSaveTechnical(e: FormEvent) {
    e.preventDefault()
    setSavingTech(true)
    setFeedback(null)
    try {
      const paths = robotsDisallowText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
      const res = await fetch('/api/admin/technical-seo', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          robotsDisallowPaths: paths,
          sitemapAutoUpdate,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Could not save technical SEO settings.')
      setRobotsTxtPreview(data.robotsTxtPreview || robotsTxtPreview)
      setRobotsDisallowText((data.robotsDisallowPaths || []).join('\n'))
      setFeedback({
        kind: 'success',
        message: 'robots.txt rules and sitemap controls updated.',
      })
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSavingTech(false)
    }
  }

  return (
    <>
      <AdminPageHeading
        title="Technical SEO"
        description="Manage 301/308 redirects with loop protection, robots.txt crawl rules, and XML sitemap monitoring."
        actions={
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className={adminSecondaryBtnCls}
          >
            <RefreshCw className={`size-4 text-gold-dark ${loading ? 'animate-spin' : ''}`} />
            Refresh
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

      <div className="space-y-6">
        {/* Redirect Rules Manager */}
        <AdminCard className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div>
              <h2 className="text-base font-extrabold text-navy">Dynamic 301 / 308 Redirects</h2>
              <p className="text-xs text-muted">
                Circular chains and self-redirects are automatically blocked before saving.
              </p>
            </div>
            <span className="rounded-full border border-gold-border bg-gold-soft px-3 py-1 text-xs font-bold text-gold-dark tabular-nums">
              {redirects.length} rules
            </span>
          </div>

          <form
            onSubmit={handleSaveRule}
            className="grid gap-4 rounded-xl border border-line bg-cream/40 p-4 lg:grid-cols-[1fr_1fr_110px_1fr_auto]"
          >
            <div>
              <label className={adminLabelCls}>Source Path</label>
              <input
                required
                value={form.sourcePath}
                onChange={(e) => setForm({ ...form, sourcePath: e.target.value })}
                placeholder="/old-page/"
                className={adminInputCls}
              />
            </div>
            <div>
              <label className={adminLabelCls}>Target URL</label>
              <input
                required
                value={form.targetUrl}
                onChange={(e) => setForm({ ...form, targetUrl: e.target.value })}
                placeholder="/new-page/ or https://..."
                className={adminInputCls}
              />
            </div>
            <div>
              <label className={adminLabelCls}>Code</label>
              <select
                value={form.statusCode}
                onChange={(e) =>
                  setForm({ ...form, statusCode: Number(e.target.value) === 308 ? 308 : 301 })
                }
                className={adminInputCls}
              >
                <option value={301}>301</option>
                <option value={308}>308</option>
              </select>
            </div>
            <div>
              <label className={adminLabelCls}>Notes</label>
              <input
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Reason for redirect"
                className={adminInputCls}
              />
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" disabled={savingRule} className={adminGoldBtnCls}>
                {editingId ? <Save className="size-4" /> : <Plus className="size-4" />}
                {editingId ? 'Update' : 'Add'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setForm(EMPTY_FORM)
                  }}
                  className={adminSecondaryBtnCls}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  loadRedirects(search).catch(() => null)
                }
              }}
              placeholder="Search redirects by path, target, or note…"
              className={`${adminInputCls} max-w-sm`}
            />
            <button
              type="button"
              onClick={() => loadRedirects(search).catch(() => null)}
              className={adminSecondaryBtnCls}
            >
              Search
            </button>
          </div>

          {redirects.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line py-8 text-center text-sm text-muted">
              No redirect rules configured yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
                    <th className="pb-2.5 pr-3">Redirect Rule</th>
                    <th className="pb-2.5 pr-3">Code</th>
                    <th className="pb-2.5 pr-3">Status</th>
                    <th className="pb-2.5 pr-3">Notes</th>
                    <th className="pb-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {redirects.map((rule) => (
                    <tr key={rule.id} className="hover:bg-cream/40">
                      <td className="py-3 pr-3">
                        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-semibold text-navy">
                          <span>{rule.sourcePath}</span>
                          <ArrowRight className="size-3.5 text-gold-dark" />
                          <span className="text-muted">{rule.targetUrl}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <span className="rounded-md bg-navy/5 px-2 py-0.5 text-xs font-bold text-navy">
                          {rule.statusCode}
                        </span>
                      </td>
                      <td className="py-3 pr-3">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(rule)}
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            rule.isActive
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-100 text-slate-600'
                          }`}
                        >
                          {rule.isActive ? 'Active' : 'Paused'}
                        </button>
                      </td>
                      <td className="py-3 pr-3 text-xs text-muted">{rule.notes || '—'}</td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(rule.id)
                              setForm({
                                sourcePath: rule.sourcePath,
                                targetUrl: rule.targetUrl,
                                statusCode: rule.statusCode,
                                isActive: rule.isActive,
                                notes: rule.notes,
                              })
                            }}
                            className={adminSecondaryBtnCls}
                            aria-label={`Edit ${rule.sourcePath}`}
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRule(rule)}
                            className={adminDangerBtnCls}
                            aria-label={`Delete ${rule.sourcePath}`}
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>

        {/* robots.txt & sitemap.xml */}
        <div className="grid gap-6 lg:grid-cols-2">
          <AdminCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <FileCode2 className="size-4 text-gold-dark" />
                <h2 className="text-base font-extrabold text-navy">robots.txt Controls</h2>
              </div>
              <a
                href={robotsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-gold-dark hover:underline"
              >
                Open live <ExternalLink className="size-3.5" />
              </a>
            </div>

            <form onSubmit={handleSaveTechnical} className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-muted">
                  Protected paths (always disallowed):{' '}
                  <span className="font-mono text-navy">{mandatoryDisallow.join(', ')}</span>
                </p>
              </div>
              <div>
                <label className={adminLabelCls}>Additional Disallow Paths (one per line)</label>
                <textarea
                  rows={4}
                  value={robotsDisallowText}
                  onChange={(e) => setRobotsDisallowText(e.target.value)}
                  placeholder={'/temp/\n/preview/'}
                  className={`${adminTextareaCls} font-mono text-xs`}
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-navy">
                <input
                  type="checkbox"
                  checked={sitemapAutoUpdate}
                  onChange={(e) => setSitemapAutoUpdate(e.target.checked)}
                  className="size-4 accent-gold-dark"
                />
                Automatically regenerate XML Sitemap when content changes
              </label>
              <button type="submit" disabled={savingTech} className={adminPrimaryBtnCls}>
                <Save className="size-4" />
                {savingTech ? 'Saving…' : 'Save Crawl & Sitemap Settings'}
              </button>
            </form>

            <div>
              <p className="mb-1.5 text-xs font-bold tracking-[0.04em] text-muted uppercase">
                Live robots.txt Preview
              </p>
              <pre className="overflow-x-auto rounded-xl bg-navy-deep p-4 font-mono text-xs leading-relaxed text-[#e2e8f0]">
                {robotsTxtPreview || 'Loading…'}
              </pre>
            </div>
          </AdminCard>

          <AdminCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="text-base font-extrabold text-navy">XML Sitemap Viewer</h2>
                <p className="text-xs text-muted">{sitemapUrls.length} canonical URLs indexed</p>
              </div>
              <a
                href={sitemapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-gold-dark hover:underline"
              >
                Open sitemap.xml <ExternalLink className="size-3.5" />
              </a>
            </div>

            <div className="max-h-[430px] overflow-y-auto rounded-xl border border-line">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-cream text-[10px] font-bold tracking-[0.06em] text-muted uppercase">
                  <tr>
                    <th className="px-3 py-2.5">URL</th>
                    <th className="px-3 py-2.5">Freq</th>
                    <th className="px-3 py-2.5 text-right">Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {sitemapUrls.map((item) => (
                    <tr key={item.url} className="hover:bg-cream/40">
                      <td className="px-3 py-2 font-mono text-[11px] break-all text-navy">
                        {item.url.replace('https://goldscalculator.us.com', '') || '/'}
                      </td>
                      <td className="px-3 py-2 text-muted capitalize">{item.changeFrequency}</td>
                      <td className="px-3 py-2 text-right font-bold text-gold-dark tabular-nums">
                        {item.priority.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                  {sitemapUrls.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-3 py-8 text-center text-muted">
                        No sitemap URLs returned.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </div>
      </div>
    </>
  )
}
