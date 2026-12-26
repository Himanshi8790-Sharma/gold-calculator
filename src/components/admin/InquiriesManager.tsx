'use client'

import { useCallback, useEffect, useState } from 'react'
import { Mail, MailOpen, Trash2 } from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  adminDangerBtnCls,
  adminInputCls,
  adminSecondaryBtnCls,
} from './AdminUiPrimitives'

interface Inquiry {
  id: number
  firstName: string
  lastName: string
  email: string
  topic: string
  message: string
  status: 'unread' | 'read'
  createdAt: string
}

export default function InquiriesManager() {
  const [items, setItems] = useState<Inquiry[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (statusFilter) params.set('status', statusFilter)
      if (search.trim()) params.set('search', search.trim())
      const qs = params.toString() ? `?${params.toString()}` : ''
      const res = await fetch(`/api/admin/inquiries${qs}`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to load inquiries.')
      setItems(data.items || [])
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Error loading inquiries.' })
    } finally {
      setLoading(false)
    }
  }, [statusFilter, search])

  useEffect(() => {
    load()
  }, [load])

  async function toggleStatus(inq: Inquiry) {
    const next = inq.status === 'unread' ? 'read' : 'unread'
    const res = await fetch('/api/admin/inquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: inq.id, status: next }),
    })
    if (res.ok) load()
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this contact inquiry permanently?')) return
    const res = await fetch(`/api/admin/inquiries?id=${id}`, { method: 'DELETE' })
    if (res.ok) {
      setFeedback({ kind: 'success', message: 'Inquiry deleted.' })
      load()
    }
  }

  const unreadCount = items.filter((i) => i.status === 'unread').length

  return (
    <>
      <AdminPageHeading
        title="Contact Inquiries"
        description={`Messages submitted through the website Contact Us form (${unreadCount} unread).`}
      />

      {feedback && (
        <FeedbackBanner kind={feedback.kind} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      <AdminCard>
        <div className="mb-4 grid gap-3 sm:grid-cols-[1.5fr_1fr]">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, topic, or message…"
            className={adminInputCls}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={adminInputCls}
          >
            <option value="">All Messages</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-muted">Loading inquiries…</p>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">No contact messages yet.</p>
        ) : (
          <div className="space-y-3">
            {items.map((inq) => (
              <div
                key={inq.id}
                className={`rounded-2xl border p-4 ${
                  inq.status === 'unread'
                    ? 'border-gold bg-gold-tint/50'
                    : 'border-line bg-white'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-navy">
                        {inq.firstName} {inq.lastName}
                      </span>
                      <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-[10px] font-bold text-gold-dark uppercase">
                        {inq.topic}
                      </span>
                      {inq.status === 'unread' && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 uppercase">
                          New
                        </span>
                      )}
                    </div>
                    <a
                      href={`mailto:${inq.email}`}
                      className="mt-0.5 inline-block text-xs font-semibold text-gold-dark hover:underline"
                    >
                      {inq.email}
                    </a>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#3f495c]">
                      {inq.message}
                    </p>
                    <p className="mt-2 text-[11px] text-muted">
                      {new Date(inq.createdAt).toLocaleString('en-US', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleStatus(inq)}
                      className={`${adminSecondaryBtnCls} min-h-9 px-3 text-xs`}
                    >
                      {inq.status === 'unread' ? (
                        <>
                          <MailOpen className="size-3.5" /> Mark Read
                        </>
                      ) : (
                        <>
                          <Mail className="size-3.5" /> Mark Unread
                        </>
                      )}
                    </button>
                    <button type="button" onClick={() => handleDelete(inq.id)} className={adminDangerBtnCls}>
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
