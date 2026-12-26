'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, RefreshCw, Search } from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  adminInputCls,
  adminSecondaryBtnCls,
} from './AdminUiPrimitives'

interface ActivityItem {
  id: number
  userEmail: string
  action: string
  entityType: string
  entityId: string | null
  summary: string
  createdAt: string
}

interface PaginationState {
  page: number
  limit: number
  total: number
  totalPages: number
}

export default function ActivityLogsManager() {
  const [items, setItems] = useState<ActivityItem[]>([])
  const [actions, setActions] = useState<string[]>([])
  const [entityTypes, setEntityTypes] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [entityFilter, setEntityFilter] = useState('')
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadLogs = useCallback(
    async (page = 1, q = search, act = actionFilter, ent = entityFilter) => {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams()
        params.set('page', String(page))
        params.set('limit', '20')
        if (q.trim()) params.set('search', q.trim())
        if (act) params.set('action', act)
        if (ent) params.set('entityType', ent)
        const res = await fetch(`/api/admin/activity?${params.toString()}`)
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.error || 'Failed to load activity logs.')
        setItems(data.items || [])
        setActions(data.filters?.actions || [])
        setEntityTypes(data.filters?.entityTypes || [])
        if (data.pagination) setPagination(data.pagination)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load logs.')
      } finally {
        setLoading(false)
      }
    },
    [search, actionFilter, entityFilter],
  )

  useEffect(() => {
    loadLogs(1, '', '', '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <AdminPageHeading
        title="Activity Logs"
        description="Searchable and filterable audit trail of admin actions, content edits, SEO updates, and moderation events."
        actions={
          <button
            type="button"
            onClick={() => loadLogs(pagination.page)}
            disabled={loading}
            className={adminSecondaryBtnCls}
          >
            <RefreshCw className={`size-4 text-gold-dark ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        }
      />

      {error && <FeedbackBanner kind="error" message={error} onDismiss={() => setError(null)} />}

      <AdminCard className="space-y-5">
        <div className="grid gap-3 md:grid-cols-[1.5fr_1fr_1fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') loadLogs(1, search, actionFilter, entityFilter)
              }}
              placeholder="Search summary, user email, action, or entity ID…"
              className={`${adminInputCls} pl-10`}
            />
          </div>
          <select
            value={actionFilter}
            onChange={(e) => {
              const v = e.target.value
              setActionFilter(v)
              loadLogs(1, search, v, entityFilter)
            }}
            className={adminInputCls}
          >
            <option value="">All Actions</option>
            {actions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <select
            value={entityFilter}
            onChange={(e) => {
              const v = e.target.value
              setEntityFilter(v)
              loadLogs(1, search, actionFilter, v)
            }}
            className={adminInputCls}
          >
            <option value="">All Types</option>
            {entityTypes.map((et) => (
              <option key={et} value={et}>
                {et}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => loadLogs(1, search, actionFilter, entityFilter)}
            className={adminSecondaryBtnCls}
          >
            Filter
          </button>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-muted">Loading audit logs…</p>
        ) : items.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line py-10 text-center text-sm text-muted">
            No matching activity logs found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
                  <th className="pb-2.5 pr-3">Action</th>
                  <th className="pb-2.5 pr-3">Type</th>
                  <th className="pb-2.5 pr-3">Details</th>
                  <th className="pb-2.5 pr-3">Admin</th>
                  <th className="pb-2.5 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-cream/40">
                    <td className="py-3 pr-3 align-top">
                      <span className="inline-block rounded-md border border-gold-border bg-gold-soft px-2 py-0.5 font-mono text-[11px] font-bold text-gold-dark">
                        {item.action}
                      </span>
                    </td>
                    <td className="py-3 pr-3 align-top text-xs font-semibold text-muted capitalize">
                      {item.entityType}
                      {item.entityId ? <span className="ml-1 text-[11px]">#{item.entityId}</span> : null}
                    </td>
                    <td className="py-3 pr-3 align-top text-xs font-medium text-navy">
                      {item.summary}
                    </td>
                    <td className="py-3 pr-3 align-top text-xs text-muted">{item.userEmail}</td>
                    <td className="py-3 align-top text-right text-xs whitespace-nowrap text-muted tabular-nums">
                      {new Date(item.createdAt).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-xs font-semibold text-muted tabular-nums">
            Showing {items.length} of {pagination.total} entries (Page {pagination.page} of{' '}
            {pagination.totalPages})
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => loadLogs(pagination.page - 1)}
              className={adminSecondaryBtnCls}
            >
              <ChevronLeft className="size-4" /> Prev
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => loadLogs(pagination.page + 1)}
              className={adminSecondaryBtnCls}
            >
              Next <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </AdminCard>
    </>
  )
}
