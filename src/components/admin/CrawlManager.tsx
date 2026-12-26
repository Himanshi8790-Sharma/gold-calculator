'use client'

import { useState } from 'react'
import { CheckCircle2, ExternalLink, Radar, XCircle } from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  adminGoldBtnCls,
  adminInputCls,
} from './AdminUiPrimitives'

interface CrawlResult {
  path: string
  group: 'page' | 'category' | 'blog'
  status: number
  ok: boolean
  responseTimeMs: number
  hasTitle: boolean
  title: string
  hasDescription: boolean
  hasCanonical: boolean
  hasH1: boolean
  hasSchema: boolean
  issues: string[]
}

interface CrawlSummary {
  total: number
  passed: number
  failed: number
  avgResponseTimeMs: number
  checkedAt: string
}

export default function CrawlManager() {
  const [crawling, setCrawling] = useState(false)
  const [summary, setSummary] = useState<CrawlSummary | null>(null)
  const [results, setResults] = useState<CrawlResult[]>([])
  const [filter, setFilter] = useState<'all' | 'passed' | 'failed' | 'page' | 'category' | 'blog'>('all')
  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  async function runCrawl() {
    setCrawling(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/crawl')
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Crawl failed.')
      setSummary(data.summary)
      setResults(data.results || [])
      setFeedback({
        kind: data.summary.failed === 0 ? 'success' : 'error',
        message: `Crawl finished: ${data.summary.passed}/${data.summary.total} pages healthy (avg ${data.summary.avgResponseTimeMs} ms).`,
      })
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Crawl error.' })
    } finally {
      setCrawling(false)
    }
  }

  const q = search.trim().toLowerCase()
  const filtered = results.filter((r) => {
    const matchFilter =
      filter === 'all' ||
      (filter === 'passed' && r.ok) ||
      (filter === 'failed' && !r.ok) ||
      r.group === filter
    const matchQ = !q || r.path.toLowerCase().includes(q) || r.title.toLowerCase().includes(q)
    return matchFilter && matchQ
  })

  return (
    <>
      <AdminPageHeading
        title="Site Crawl & SEO Health"
        description="Run a live check on all pages, blog categories, and articles for HTTP status, title, meta description, canonical, H1, and JSON-LD schema."
        actions={
          <button type="button" onClick={runCrawl} disabled={crawling} className={adminGoldBtnCls}>
            <Radar className="size-4" />
            {crawling ? 'Crawling Site…' : 'Run Live Crawl'}
          </button>
        }
      />

      {feedback && (
        <FeedbackBanner kind={feedback.kind} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      {summary && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total URLs Checked', value: summary.total },
            { label: 'Healthy (Passed)', value: summary.passed },
            { label: 'Issues Found', value: summary.failed },
            { label: 'Avg Response Time', value: `${summary.avgResponseTimeMs} ms` },
          ].map((stat) => (
            <AdminCard key={stat.label} className="p-4">
              <p className="text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
                {stat.label}
              </p>
              <p className="mt-1.5 text-2xl font-extrabold text-navy tabular-nums">{stat.value}</p>
            </AdminCard>
          ))}
        </div>
      )}

      <AdminCard>
        {results.length === 0 ? (
          <div className="py-12 text-center">
            <Radar className="mx-auto size-10 text-gold" />
            <p className="mt-3 text-sm font-bold text-navy">Ready to audit your live pages</p>
            <p className="mt-1 text-xs text-muted">
              Click &ldquo;Run Live Crawl&rdquo; to inspect status codes, meta tags, canonicals, H1s, and schemas.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-4 grid gap-3 sm:grid-cols-[1.5fr_1fr]">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by path or page title…"
                className={adminInputCls}
              />
              <select
                value={filter}
                onChange={(e) =>
                  setFilter(e.target.value as typeof filter)
                }
                className={adminInputCls}
              >
                <option value="all">All URLs ({results.length})</option>
                <option value="passed">Healthy Only</option>
                <option value="failed">Issues Only</option>
                <option value="page">Core Pages</option>
                <option value="category">Blog Categories</option>
                <option value="blog">Blog Articles</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead>
                  <tr className="border-b border-line text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
                    <th className="pb-2.5 pr-3">URL Path</th>
                    <th className="pb-2.5 pr-3">Status</th>
                    <th className="pb-2.5 pr-3">Speed</th>
                    <th className="pb-2.5 pr-3">Checks</th>
                    <th className="pb-2.5">Issues</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((r) => (
                    <tr key={r.path} className="hover:bg-cream/40">
                      <td className="py-3 pr-3">
                        <a
                          href={r.path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono font-semibold text-navy hover:text-gold-dark"
                        >
                          {r.path} <ExternalLink className="size-3" />
                        </a>
                        {r.title && <p className="mt-0.5 max-w-xs truncate text-[11px] text-muted">{r.title}</p>}
                      </td>
                      <td className="py-3 pr-3 font-bold tabular-nums">
                        <span className={r.status === 200 ? 'text-emerald-700' : 'text-red-700'}>
                          {r.status || 'ERR'}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-muted tabular-nums">{r.responseTimeMs} ms</td>
                      <td className="py-3 pr-3">
                        <div className="flex flex-wrap gap-1">
                          {[
                            ['Title', r.hasTitle],
                            ['Desc', r.hasDescription],
                            ['Canon', r.hasCanonical],
                            ['H1', r.hasH1],
                            ['Schema', r.hasSchema],
                          ].map(([lbl, ok]) => (
                            <span
                              key={String(lbl)}
                              className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                              }`}
                            >
                              {ok ? <CheckCircle2 className="size-2.5" /> : <XCircle className="size-2.5" />}
                              {lbl}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 text-red-700">
                        {r.issues.length > 0 ? r.issues.join(', ') : <span className="text-emerald-700 font-semibold">All checks passed</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </AdminCard>
    </>
  )
}
