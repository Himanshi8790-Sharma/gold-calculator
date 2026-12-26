import type { ReactNode } from 'react'

export const adminInputCls =
  'h-11 w-full min-w-0 rounded-lg border border-[#d8dce6] bg-[#fcfcfe] px-3.5 text-sm font-medium text-navy placeholder-[#8a94a6] transition-colors focus:border-gold focus:bg-white focus:outline-none'

export const adminTextareaCls =
  'w-full min-w-0 rounded-lg border border-[#d8dce6] bg-[#fcfcfe] px-3.5 py-2.5 text-sm font-medium text-navy placeholder-[#8a94a6] transition-colors focus:border-gold focus:bg-white focus:outline-none'

export const adminLabelCls =
  'mb-1.5 block text-xs font-bold tracking-[0.04em] text-navy uppercase'

export const adminPrimaryBtnCls =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-navy px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-navy-panel disabled:cursor-not-allowed disabled:opacity-60'

export const adminGoldBtnCls =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-bold text-navy-deep transition-colors hover:bg-gold-hover disabled:cursor-not-allowed disabled:opacity-60'

export const adminSecondaryBtnCls =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-gold-border bg-white px-4 py-2 text-sm font-semibold text-navy transition-colors hover:border-gold hover:bg-gold-tint disabled:cursor-not-allowed disabled:opacity-60'

export const adminDangerBtnCls =
  'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60'

export function AdminPageHeading({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-[28px]">
          {title}
        </h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  )
}

export function AdminCard({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-2xl border border-gold-border bg-white p-5 shadow-[0_6px_20px_rgba(23,37,84,0.04)] sm:p-6 ${className}`}
    >
      {children}
    </div>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase()
  const cls =
    s === 'published' || s === 'active' || s === 'completed'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
      : s === 'scheduled' || s === 'in_progress' || s === 'planned'
        ? 'border-amber-200 bg-amber-50 text-amber-800'
        : s === 'lost' || s === 'broken' || s === 'rejected'
          ? 'border-red-200 bg-red-50 text-red-700'
          : 'border-slate-200 bg-slate-100 text-slate-700'

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${cls}`}
    >
      {status.replace(/_/g, ' ')}
    </span>
  )
}

export function FeedbackBanner({
  kind,
  message,
  onDismiss,
}: {
  kind: 'success' | 'error'
  message: string
  onDismiss?: () => void
}) {
  const cls =
    kind === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-red-200 bg-red-50 text-red-800'

  return (
    <div
      role="status"
      className={`mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${cls}`}
    >
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-bold underline underline-offset-2"
        >
          Dismiss
        </button>
      )}
    </div>
  )
}
