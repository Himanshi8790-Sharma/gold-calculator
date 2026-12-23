'use client'

import {
  calculatePricePerGram,
  formatDateTime,
  formatMoney,
  karatMeta,
  karats,
} from '@/lib/gold'
import {
  GRAMS_PER_GRAIN,
  GRAMS_PER_PENNYWEIGHT,
  calculateSpotPerOzt,
} from '@/lib/goldMath'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import { useMarket } from '@/components/common/MarketProvider'

export default function PriceGuideTrackerSection() {
  const { quote, fx, feed, fxLive, isRefreshing, statusLabel, currency, refresh } =
    useMarket()

  const spotPerOzt = calculateSpotPerOzt(quote.price, fx.rates[currency])
  const perGram24K = calculatePricePerGram(quote, fx, currency, 24)
  const reversedKarats = [...karats].reverse()

  const badgeStyle =
    feed === 'live'
      ? 'border-[#cfe5d7] bg-[#f1fbf5] text-[#1e5c3a]'
      : feed === 'checking' || isRefreshing
        ? 'border-gold-border bg-gold-tint text-gold-dark'
        : 'border-[#f0d9b5] bg-[#fff8ec] text-[#8a5713]'

  const dotColor =
    feed === 'live'
      ? 'bg-success'
      : feed === 'offline'
        ? 'bg-[#dc2626]'
        : 'bg-warning'

  return (
    <section
      id="live-spot-tracker"
      aria-labelledby="spot-tracker-title"
      className={`${containerClass} relative z-10 -mt-6 scroll-mt-24 pb-12 sm:pb-16`}
    >
      <div className="overflow-hidden rounded-2xl border border-[#e9e5dc] bg-white shadow-[0_14px_38px_rgba(23,37,84,0.09)]">
        {/* Top Tracker Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-cream/80 px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy text-gold-light">
              <Icon name="trend" className="size-5" />
            </span>
            <div>
              <h2
                id="spot-tracker-title"
                className="text-lg font-bold tracking-tight text-navy"
              >
                XAU / {currency} Spot Price Dashboard
              </h2>
              <p className="text-xs text-muted">
                Last updated:{' '}
                <time dateTime={quote.updatedAt}>{formatDateTime(quote.updatedAt)}</time>
                {currency !== 'USD' &&
                  ` · ${fxLive ? 'Daily' : 'Reference'} FX (${fx.date})`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${badgeStyle}`}
            >
              <span className={`size-2 rounded-full ${dotColor}`} />
              {statusLabel}
            </span>
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={isRefreshing}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-bold text-navy transition-colors hover:border-gold disabled:opacity-50"
            >
              <Icon
                name="refresh"
                className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              {isRefreshing ? 'Updating' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* Main Snapshot Grid */}
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.15fr_1fr]">
          {/* Primary Spot Number + Unit Cards */}
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-[0.1em] text-gold-dark uppercase">
              24K Benchmark Spot Price
            </p>
            <p className="mt-1.5 font-extrabold tracking-[-0.045em] text-navy tabular-nums text-[clamp(2.25rem,4.4vw,3.5rem)] leading-none">
              {formatMoney(spotPerOzt, currency)}{' '}
              <span className="text-base font-semibold tracking-normal text-muted">
                / troy oz
              </span>
            </p>
            {currency !== 'USD' && (
              <p className="mt-1.5 text-sm font-medium text-muted tabular-nums">
                Base USD quote: {formatMoney(quote.price, 'USD')} USD / oz t
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Per Gram', val: perGram24K, sub: '1 g' },
                { label: 'Per DWT', val: perGram24K * GRAMS_PER_PENNYWEIGHT, sub: '1.555 g' },
                { label: 'Per Grain', val: perGram24K * GRAMS_PER_GRAIN, sub: '0.065 g' },
                { label: 'Per Kilogram', val: perGram24K * 1000, sub: '1,000 g' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-gold-border bg-gold-tint/70 px-3.5 py-3"
                >
                  <p className="text-[11px] font-bold tracking-[0.04em] text-muted uppercase">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-navy tabular-nums sm:text-base">
                    {formatMoney(item.val, currency)}
                  </p>
                  <p className="text-[11px] text-muted">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Live Purity Scale Chart (Real computed data only) */}
          <div className="rounded-2xl border border-line bg-cream/65 p-5">
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-navy">
                Live Rate per Gram by Karat
              </h3>
              <span className="text-[11px] font-semibold text-muted">{currency} / g</span>
            </div>

            <div className="grid gap-3">
              {reversedKarats.map((karat) => {
                const meta = karatMeta[karat]
                const rate = calculatePricePerGram(quote, fx, currency, karat)
                const widthPct = (karat / 24) * 100
                return (
                  <div key={karat} className="grid gap-1">
                    <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                      <span className="font-bold text-navy">
                        {meta.label}{' '}
                        <span className="font-medium text-muted">
                          ({meta.percentLabel})
                        </span>
                      </span>
                      <span className="font-extrabold text-navy">
                        {formatMoney(rate, currency)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white ring-1 ring-line">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-navy to-gold"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
