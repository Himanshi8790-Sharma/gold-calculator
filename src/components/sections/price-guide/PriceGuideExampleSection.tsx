'use client'

import Link from 'next/link'
import { calculatePricePerGram, formatMoney } from '@/lib/gold'
import { calculateBuyEstimate } from '@/lib/goldMath'
import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import { useMarket } from '@/components/common/MarketProvider'

export default function PriceGuideExampleSection() {
  const { quote, fx, currency } = useMarket()

  const sampleWeight = 10
  const sampleKarat = 18
  const sampleTaxPct = 6

  const perGram24K = calculatePricePerGram(quote, fx, currency, 24)
  const estimate = calculateBuyEstimate({
    grossWeight: sampleWeight,
    unit: 'g',
    purity: { mode: 'karat', karat: sampleKarat },
    spotUsdPerOzt: quote.price,
    fxRate: fx.rates[currency],
    makingMode: 'percent',
    makingValue: 10,
    taxPercent: sampleTaxPct,
  })

  return (
    <section
      id="gold-price-example"
      aria-labelledby="pg-example-title"
      className="scroll-mt-24 border-y border-line bg-white py-14 sm:py-18"
    >
      <div className={`${containerClass} grid items-center gap-8 lg:grid-cols-2 lg:gap-12`}>
        <div>
          <p className={kickerClass}>Live worked example</p>
          <h2 id="pg-example-title" className={`mt-2 ${h2Class}`}>
            Gold Price Guide: Worked Example
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Using the current 24K gold price per gram of{' '}
            <strong className="font-semibold text-navy tabular-nums">
              {formatMoney(perGram24K, currency)} / g
            </strong>
            , here is how a{' '}
            <strong className="font-semibold text-navy">10 g, 18K gold ring</strong>{' '}
            goes from melt value to an illustrative retail price, assuming 10% making
            charges and 6% sales tax.
          </p>

          <div className="mt-5 grid gap-2.5 text-sm">
            {[
              `Pure gold content = 10 g × (18 ÷ 24) = 7.5 g`,
              `Melt value = 7.5 g × ${formatMoney(perGram24K, currency)}/g = ${formatMoney(estimate.meltValue, currency)}`,
              `Retail subtotal = ${formatMoney(estimate.meltValue, currency)} + ${formatMoney(estimate.makingCharge, currency)} making charges = ${formatMoney(estimate.meltValue + estimate.makingCharge, currency)}`,
            ].map((line) => (
              <div
                key={line}
                className="flex items-start gap-2.5 rounded-xl border border-gold-border bg-gold-tint/70 px-4 py-2.5 text-navy tabular-nums"
              >
                <Icon name="check" className="mt-0.5 size-4 shrink-0 text-gold-dark" />
                <span>{line}</span>
              </div>
            ))}
          </div>

          <Link
            href="/gold-calculator/"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-navy-panel"
          >
            Calculate Your Own Item <Icon name="arrow" className="size-4 text-gold-light" />
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-navy-border bg-navy-panel p-6 text-white shadow-[0_14px_36px_rgba(11,21,49,0.2)]">
          <div className="flex items-center justify-between gap-2 border-b border-navy-border pb-4">
            <h3 className="flex items-center gap-2.5 text-lg font-bold">
              <span className="grid size-9 place-items-center rounded-lg bg-gold/15 text-gold-light">
                <Icon name="book" className="size-4" />
              </span>
              Example: 10 g · 18K Gold
            </h3>
            <span className="rounded-full border border-gold/35 bg-gold/12 px-2.5 py-0.5 text-xs font-bold text-gold-light">
              {currency}
            </span>
          </div>

          <dl className="mt-3 grid gap-0 text-sm tabular-nums">
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-[#d4ddf0]">Pure gold weight</dt>
              <dd className="font-semibold text-white">7.5 g (75%)</dd>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-[#d4ddf0]">Estimated melt value</dt>
              <dd className="font-bold text-white">
                {formatMoney(estimate.meltValue, currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-[#d4ddf0]">Illustrative making charges (10%)</dt>
              <dd className="font-semibold">
                +{formatMoney(estimate.makingCharge, currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <dt className="text-[#d4ddf0]">Illustrative sales tax (6%)*</dt>
              <dd className="font-semibold">
                +{formatMoney(estimate.taxAmount, currency)}
              </dd>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-navy-border pt-4 font-bold">
              <dt>Example purchase estimate</dt>
              <dd className="text-2xl text-gold-light">
                {formatMoney(estimate.finalTotal, currency)}
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs leading-relaxed text-[#b9c6df]">
            *Illustrative only — actual US sales tax varies by state, locality, and
            product type (bullion vs. jewelry).
          </p>
        </div>
      </div>
    </section>
  )
}
