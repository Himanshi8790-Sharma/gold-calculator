'use client'

import { calculatePricePerGram, formatMoney } from '@/lib/gold'
import { calculateBuyEstimate, calculateSellEstimate } from '@/lib/goldMath'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'
import { useMarket } from '@/components/common/MarketProvider'

export default function HowItWorksExampleSection() {
  const { quote, fx, currency } = useMarket()

  const perGram24K = calculatePricePerGram(quote, fx, currency, 24)
  const buyEx = calculateBuyEstimate({
    grossWeight: 10,
    unit: 'g',
    purity: { mode: 'karat', karat: 18 },
    spotUsdPerOzt: quote.price,
    fxRate: fx.rates[currency],
    makingMode: 'fixed',
    makingValue: 50,
    additionalFees: 20,
    taxPercent: 6,
  })
  const sellEx = calculateSellEstimate({
    grossWeight: 10,
    unit: 'g',
    purity: { mode: 'karat', karat: 18 },
    spotUsdPerOzt: quote.price,
    fxRate: fx.rates[currency],
    deductionMode: 'percent',
    deductionValue: 15,
    additionalFees: 20,
  })

  return (
    <section
      id="worked-example"
      aria-labelledby="hiw-example-title"
      className="scroll-mt-24 border-y border-line bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        <SectionIntro
          id="hiw-example-title"
          label="Live worked example"
          title="Gold Calculation Example"
        >
          Follow a <strong className="text-navy">10 g, 18K gold item</strong> with 7.5 g
          of pure gold, priced at a 24K rate of {formatMoney(perGram24K, currency)} per
          gram, through both <strong className="text-navy">Buy Gold</strong> and{' '}
          <strong className="text-navy">Sell Gold</strong> modes.
        </SectionIntro>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Buy Example */}
          <article className="overflow-hidden rounded-2xl border border-gold-border bg-cream/65 p-6 shadow-[0_6px_20px_rgba(23,37,84,0.05)]">
            <div className="flex items-center justify-between gap-2 border-b border-gold-border pb-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-lg bg-navy text-gold-light">
                  <Icon name="cart" className="size-4" />
                </span>
                <h3 className="text-lg font-bold text-navy">Buy Gold Example</h3>
              </div>
              <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-xs font-bold text-gold-dark">
                10 g · 18K
              </span>
            </div>
            <dl className="mt-3 grid gap-0 text-sm tabular-nums">
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">Gold Value (7.5 g pure)</dt>
                <dd className="font-bold text-navy">
                  {formatMoney(buyEx.meltValue, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">Making Charges (fixed)</dt>
                <dd className="font-semibold text-navy">
                  +{formatMoney(buyEx.makingCharge, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">Additional Fees</dt>
                <dd className="font-semibold text-navy">
                  +{formatMoney(buyEx.additionalFees, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-muted">Sales Tax (6% illustrative)</dt>
                <dd className="font-semibold text-navy">
                  +{formatMoney(buyEx.taxAmount, currency)}
                </dd>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 border-t border-gold-border pt-3 font-bold">
                <dt className="text-navy">Final Estimate (Purchase)</dt>
                <dd className="text-xl text-gold-dark">
                  {formatMoney(buyEx.finalTotal, currency)}
                </dd>
              </div>
            </dl>
          </article>

          {/* Sell Example */}
          <article className="overflow-hidden rounded-2xl border border-navy-border bg-navy-panel p-6 text-white shadow-[0_10px_28px_rgba(11,21,49,0.16)]">
            <div className="flex items-center justify-between gap-2 border-b border-navy-border pb-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-lg bg-gold/15 text-gold-light">
                  <Icon name="tag" className="size-4" />
                </span>
                <h3 className="text-lg font-bold text-white">Sell Gold Example</h3>
              </div>
              <span className="rounded-full border border-gold/35 bg-gold/12 px-2.5 py-0.5 text-xs font-bold text-gold-light">
                10 g · 18K
              </span>
            </div>
            <dl className="mt-3 grid gap-0 text-sm tabular-nums">
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">Gold Value (7.5 g pure)</dt>
                <dd className="font-bold text-white">
                  {formatMoney(sellEx.meltValue, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">Dealer Deduction (15%)</dt>
                <dd className="font-semibold text-[#fca5a5]">
                  −{formatMoney(sellEx.dealerDeduction, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">Additional Fees</dt>
                <dd className="font-semibold text-[#fca5a5]">
                  −{formatMoney(sellEx.additionalFees, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">Sales Tax</dt>
                <dd className="font-semibold text-[#9eb0d0]">Not applied</dd>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 border-t border-navy-border pt-3 font-bold">
                <dt>Estimated Payout</dt>
                <dd className="text-xl text-gold-light">
                  {formatMoney(sellEx.estimatedPayout, currency)}
                </dd>
              </div>
            </dl>
          </article>
        </div>
      </div>
    </section>
  )
}
