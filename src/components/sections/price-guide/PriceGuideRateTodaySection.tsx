'use client'

import Link from 'next/link'
import {
  calculatePricePerGram,
  formatDateTime,
  formatMoney,
} from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import { useMarket } from '@/components/common/MarketProvider'

const featuredKarats = [
  { karat: 24 as const, label: '24 KARAT', note: '100% theoretical' },
  { karat: 22 as const, label: '22 KARAT', note: '91.67% pure' },
  { karat: 18 as const, label: '18 KARAT', note: '75% pure' },
] as const

export default function PriceGuideRateTodaySection() {
  const { quote, fx, feed, statusLabel, currency } = useMarket()

  return (
    <section
      id="gold-rate-today"
      aria-labelledby="pg-rate-today-title"
      className={`${containerClass} scroll-mt-24 pb-14 sm:pb-18`}
    >
      <div className="relative isolate overflow-hidden rounded-3xl border border-navy-border bg-navy-deep p-6 text-white shadow-[0_20px_56px_rgba(11,21,49,0.22)] sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-gold/12 blur-3xl"
        />

        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.18fr] lg:gap-12">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-bold tracking-[0.1em] text-gold-light uppercase">
              <span
                className={`size-2 rounded-full ${
                  feed === 'live' ? 'bg-success' : 'bg-gold-light'
                }`}
              />
              {statusLabel}
            </span>

            <h2
              id="pg-rate-today-title"
              className="mt-4 text-[clamp(2rem,3.8vw,3.1rem)] leading-[1.06] font-extrabold tracking-[-0.04em]"
            >
              Gold Price Today
              <span className="block text-gold-light">Per Gram</span>
            </h2>

            <p className="mt-3 max-w-md text-base leading-relaxed text-[#d4deee]">
              Check the indicative 24K gold price per gram, 22K gold price per gram and
              18K gold price per gram in{' '}
              <strong className="font-semibold text-white">{currency}</strong>. These
              rates come directly from the global spot price feed and exclude sales tax
              and making charges.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/gold-calculator/"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-navy-deep transition-colors hover:bg-gold-hover"
              >
                <Icon name="calculator" className="size-4" />
                Open Gold Calculator
                <Icon name="arrow" className="size-4" />
              </Link>
            </div>

            <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#b9c6df]">
              <Icon name="clock" className="size-3.5 text-gold-light" />
              <time dateTime={quote.updatedAt}>{formatDateTime(quote.updatedAt)}</time>
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-gold/30 bg-navy-panel/90 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-lg bg-gold/15 text-gold-light">
                  <Icon name="sparkles" className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">Spot gold per gram</p>
                  <p className="text-xs text-[#b9c6df]">
                    Excl. sales tax &amp; making charges
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-gold/35 bg-gold/12 px-3 py-1 text-xs font-bold text-gold-light">
                {currency}
              </span>
            </div>

            <div className="relative mt-4 overflow-hidden rounded-xl border border-navy-border bg-navy-deep">
              <img
                src="/gold-bullion.webp"
                width={1200}
                height={800}
                alt="Fine gold bullion bars"
                loading="lazy"
                decoding="async"
                className="h-36 w-full object-cover object-center opacity-85 sm:h-40"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/20 to-transparent" />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {featuredKarats.map(({ karat, label, note }) => {
                const perGram = calculatePricePerGram(quote, fx, currency, karat)
                return (
                  <article
                    key={karat}
                    className="rounded-xl border border-navy-border bg-navy-surface p-4 transition-colors hover:border-gold/50"
                  >
                    <p className="text-[11px] font-bold tracking-[0.1em] text-gold-light uppercase">
                      {label}
                    </p>
                    <p className="mt-1.5 text-xl font-extrabold text-white tabular-nums">
                      {formatMoney(perGram, currency)}
                    </p>
                    <p className="mt-0.5 text-xs text-[#b9c6df]">/ gram · {note}</p>
                  </article>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
