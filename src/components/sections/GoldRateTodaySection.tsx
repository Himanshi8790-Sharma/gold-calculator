'use client'

import Link from 'next/link'
import {
  calculatePricePerGram,
  currencyNames,
  formatDateTime,
  formatMoney,
  type Currency,
} from '@/lib/gold'
import { calculateSpotPerOzt } from '@/lib/goldMath'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import { useMarket } from '@/components/common/MarketProvider'

const featuredPurities = [
  { karat: 24 as const, label: '24 KARAT', purity: '100% theoretical' },
  { karat: 22 as const, label: '22 KARAT', purity: '91.667% pure' },
  { karat: 18 as const, label: '18 KARAT', purity: '75% pure' },
] as const

export default function GoldRateTodaySection({
  homepageCopy = false,
}: {
  homepageCopy?: boolean
}) {
  const { quote, fx, feed, fxLive, statusLabel, currency, setCurrency } = useMarket()

  const badgeLabel =
    feed === 'live'
      ? 'Live Feed'
      : feed === 'delayed'
        ? 'Delayed Quote'
        : 'Reference Quote'

  return (
    <section
      id="gold-prices"
      aria-labelledby="gold-rate-today-title"
      className={`${containerClass} scroll-mt-24 pt-12 pb-14 sm:pt-16 sm:pb-18`}
    >
      <div className="relative isolate overflow-hidden rounded-3xl border border-navy-border bg-navy-deep p-6 text-white shadow-[0_20px_60px_rgba(11,21,49,0.22)] sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 -z-10 size-80 rounded-full bg-gold/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 -z-10 size-96 rounded-full bg-gold/12 blur-3xl"
        />

        <div className="grid items-center gap-8 lg:grid-cols-[1.02fr_1.18fr] lg:gap-12">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-bold tracking-[0.12em] text-gold-light uppercase">
              <span
                className={`size-2 rounded-full ${
                  feed === 'live' ? 'bg-success' : 'bg-gold-light'
                }`}
              />
              {homepageCopy ? 'LIVE MARKET RATE' : statusLabel}
            </span>

            <h2
              id="gold-rate-today-title"
              className="mt-5 text-[clamp(2rem,4vw,3.35rem)] leading-[1.05] font-extrabold tracking-[-0.045em] text-white"
            >
              Gold Rate
              <span className="block text-gold-light">Today</span>
            </h2>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#d4deee]">
              {homepageCopy ? (
                <>
                  Check the gold price today for 24K, 22K and 18K gold per gram in{' '}
                  <strong className="font-semibold text-white">{currency}</strong>. These
                  indicative rates are based on global market spot pricing and exclude tax
                  and making charges.
                </>
              ) : (
                <>
                  Indicative 24K, 22K, and 18K gold price per gram in{' '}
                  <strong className="font-semibold text-white">{currency}</strong>, derived
                  from global market spot pricing.
                </>
              )}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <label className="relative inline-flex min-w-[205px] items-center">
                <span className="sr-only">Select display currency</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  className="h-11 w-full appearance-none rounded-xl border border-navy-border bg-navy-surface py-2 pr-9 pl-4 text-sm font-semibold text-white transition-colors hover:border-gold/60 focus:border-gold-light"
                >
                  {Object.entries(currencyNames).map(([code, name]) => (
                    <option key={code} value={code} className="bg-navy-deep text-white">
                      {code} – {name}
                    </option>
                  ))}
                </select>
                <Icon
                  name="down"
                  className="pointer-events-none absolute right-3 size-4 text-gold-light"
                />
              </label>

              <Link
                href="/gold-price-guide/"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-gold/40 bg-gold/12 px-4 py-2 text-sm font-bold text-gold-light transition-colors hover:bg-gold hover:text-navy-deep"
              >
                {homepageCopy ? 'Full Price Table' : 'Full price table'}{' '}
                <Icon name="arrow" className="size-4" />
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#b9c6df]">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="clock" className="size-3.5 text-gold-light" />
                <time dateTime={quote.updatedAt}>{formatDateTime(quote.updatedAt)}</time>
              </span>
              {currency !== 'USD' && (
                <span>
                  {fxLive ? 'Daily' : 'Reference'} FX · {fx.date}
                </span>
              )}
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-gold/30 bg-navy-panel/90 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-lg border border-gold/30 bg-gold/12 text-gold-light">
                  <Icon name="sparkles" className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">
                    {homepageCopy ? 'Live Gold Price' : 'Live gold price'}
                  </p>
                  <p className="text-xs text-[#b9c6df]">Excl. tax and making charges</p>
                </div>
              </div>
              <span className="rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-bold text-gold-light">
                {badgeLabel}
              </span>
            </div>

            <div className="relative mt-4 overflow-hidden rounded-xl border border-navy-border bg-navy-deep/80">
              <img
                src="/gold-bullion.webp"
                width={1200}
                height={800}
                alt="Fine gold bullion bars"
                loading="lazy"
                decoding="async"
                className="h-36 w-full object-cover object-center opacity-85 sm:h-44"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/25 to-transparent" />
              <div className="absolute right-4 bottom-3 left-4 flex flex-wrap items-end justify-between gap-2">
                <p className="text-xs font-bold tracking-[0.12em] text-gold-light uppercase">
                  24K Spot Reference
                </p>
                <p className="text-base font-extrabold tabular-nums text-white sm:text-lg">
                  {formatMoney(calculateSpotPerOzt(quote.price, fx.rates[currency]), currency)}{' '}
                  <span className="text-xs font-medium text-[#d4deee]">/ oz t</span>
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {featuredPurities.map(({ karat, label, purity }) => {
                const perGram = calculatePricePerGram(quote, fx, currency, karat)
                return (
                  <article
                    key={karat}
                    className="rounded-xl border border-navy-border bg-navy-surface/95 p-4 transition-colors hover:border-gold/50"
                  >
                    <p className="text-[11px] font-bold tracking-[0.1em] text-gold-light uppercase">
                      {label}
                    </p>
                    <p className="mt-1.5 text-xl font-extrabold tracking-tight text-white tabular-nums sm:text-[22px]">
                      {formatMoney(perGram, currency)}
                    </p>
                    <p className="mt-0.5 text-xs text-[#b9c6df]">
                      per gram ·{' '}
                      {homepageCopy && karat === 24
                        ? '99.9% pure'
                        : homepageCopy && karat === 22
                          ? '91.67% pure'
                          : purity}
                    </p>
                  </article>
                )
              })}
            </div>

            <p className="mt-4 text-xs text-[#b9c6df]">
              Spot quotes from{' '}
              <a
                href="https://gold-api.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-gold-light underline underline-offset-2"
              >
                Gold API
              </a>
              . FX rates from{' '}
              <a
                href="https://frankfurter.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-gold-light underline underline-offset-2"
              >
                Frankfurter
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
