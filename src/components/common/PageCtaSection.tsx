import Link from 'next/link'
import { containerClass } from '@/lib/styles'
import Icon, { type IconName } from './Icon'

interface PageCtaSectionProps {
  badge?: string
  badgeIcon?: IconName
  title: string
  highlight?: string
  description: string
  primaryLabel: string
  primaryHref: string
  secondaryLabel?: string
  secondaryHref?: string
}

export default function PageCtaSection({
  badge = 'Ready to estimate',
  badgeIcon = 'calculator',
  title,
  highlight,
  description,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
}: PageCtaSectionProps) {
  return (
    <section className="bg-cream pt-6 pb-16 sm:pt-10 sm:pb-20">
      <div className={containerClass}>
        <div className="relative isolate overflow-hidden rounded-3xl border border-navy-border bg-navy-deep px-6 py-12 text-center text-white shadow-[0_20px_54px_rgba(11,21,49,0.22)] sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 -z-10 size-[420px] -translate-x-1/2 rounded-full bg-gold/14 blur-3xl"
          />

          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-bold tracking-[0.12em] text-gold-light uppercase">
            <Icon name={badgeIcon} className="size-3.5" /> {badge}
          </span>

          <h2 className="mx-auto mt-5 max-w-2xl text-[clamp(1.85rem,3.6vw,2.9rem)] leading-tight font-extrabold tracking-[-0.04em] text-white">
            {title}{' '}
            {highlight && <span className="text-gold-light">{highlight}</span>}
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[#d4deee]">
            {description}
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href={primaryHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-bold text-navy-deep transition-colors hover:bg-gold-hover"
            >
              <Icon name="calculator" className="size-4" />
              {primaryLabel}
              <Icon name="arrow" className="size-4" />
            </Link>

            {secondaryLabel && secondaryHref && (
              <Link
                href={secondaryHref}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-navy-border bg-navy-surface px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-gold/60 hover:text-gold-light"
              >
                {secondaryLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
