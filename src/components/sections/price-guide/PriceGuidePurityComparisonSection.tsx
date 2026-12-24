'use client'

import {
  calculatePricePerGram,
  formatMoney,
  gramsPerOunce,
  karatMeta,
  karats,
} from '@/lib/gold'
import { GRAMS_PER_GRAIN, GRAMS_PER_PENNYWEIGHT } from '@/lib/goldMath'
import { containerClass } from '@/lib/styles'
import SectionIntro from '@/components/common/SectionIntro'
import { useMarket } from '@/components/common/MarketProvider'

const puritySwatches = {
  12: 'from-[#e9dcb5] to-[#d6c289]',
  14: 'from-[#eed694] to-[#d4b464]',
  16: 'from-[#f1d179] to-[#cfa746]',
  18: 'from-[#f3ca62] to-[#c99b31]',
  22: 'from-[#f6c445] to-[#bf8c1d]',
  24: 'from-[#ffd04d] to-[#b87f0e]',
} as const

export default function PriceGuidePurityComparisonSection() {
  const { quote, fx, currency } = useMarket()
  const reversedKarats = [...karats].reverse()

  return (
    <section
      id="purity-price-comparison"
      aria-labelledby="purity-comparison-title"
      className={`${containerClass} scroll-mt-24 py-14 sm:py-18`}
    >
      <SectionIntro
        id="purity-comparison-title"
        label="Purity comparison"
        title="Gold Price by Karat: Purity Comparison"
      >
        Compare gold value by purity with the gold price today per gram in {currency},
        from 12K to 24K. Color tones are approximate and vary with the metals in the
        alloy.
      </SectionIntro>

      {/* Visual Karat Cards */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {karats.map((karat) => {
          const meta = karatMeta[karat]
          const perGram = calculatePricePerGram(quote, fx, currency, karat)
          return (
            <article
              key={karat}
              className="flex flex-col items-center rounded-2xl border border-gold-border bg-white p-4 text-center shadow-[0_6px_18px_rgba(23,37,84,0.05)] transition-all hover:-translate-y-0.5 hover:border-gold"
            >
              <span
                aria-hidden="true"
                className={`size-12 rounded-full bg-gradient-to-br ${puritySwatches[karat]} shadow-inner ring-2 ring-gold-border`}
              />
              <h3 className="mt-3 text-base font-extrabold text-navy">{meta.label}</h3>
              <p className="text-[11px] font-semibold text-muted">
                Stamp {meta.fineness}
              </p>
              <p className="mt-2 text-lg font-extrabold text-gold-dark tabular-nums">
                {formatMoney(perGram, currency)}
              </p>
              <p className="text-[11px] text-muted">
                {karat === 24
                  ? '24K gold price per gram · 100% basis'
                  : `${meta.label} gold price per gram · ${meta.percentLabel}`}
              </p>
            </article>
          )
        })}
      </div>

      {/* Full Live Comparison Table */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_6px_22px_rgba(23,37,84,0.06)]">
        <div className="border-b border-line bg-navy-panel px-5 py-4 text-white sm:px-6">
          <h3 className="font-bold tracking-tight">Gold Rates by Karat &amp; Weight</h3>
          <p className="mt-0.5 text-xs text-[#d4deee]">
            Indicative spot metal values in {currency} before dealer premiums, making
            charges, and sales tax.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-gold-tint text-navy">
                <th className="px-4 py-3.5 font-bold sm:px-5">Purity</th>
                <th className="px-4 py-3.5 font-bold">Fineness</th>
                <th className="px-4 py-3.5 text-right font-bold">Per Grain (gr)</th>
                <th className="px-4 py-3.5 text-right font-bold">Per Gram (1 g)</th>
                <th className="px-4 py-3.5 text-right font-bold">Per DWT</th>
                <th className="px-4 py-3.5 text-right font-bold">Per Troy Oz (oz t)</th>
                <th className="px-4 py-3.5 text-right font-bold sm:px-5">Per Kg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {reversedKarats.map((karat) => {
                const meta = karatMeta[karat]
                const perGram = calculatePricePerGram(quote, fx, currency, karat)
                return (
                  <tr key={karat} className="transition-colors hover:bg-cream/65">
                    <td className="px-4 py-3.5 font-bold text-navy sm:px-5">
                      {meta.label} Gold
                    </td>
                    <td className="px-4 py-3.5 text-muted">
                      {meta.percentLabel}
                      <span className="block text-xs">Stamp: {meta.fineness}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right text-navy">
                      {formatMoney(perGram * GRAMS_PER_GRAIN, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-navy">
                      {formatMoney(perGram, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-navy">
                      {formatMoney(perGram * GRAMS_PER_PENNYWEIGHT, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-gold-dark">
                      {formatMoney(perGram * gramsPerOunce, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-navy sm:px-5">
                      {formatMoney(perGram * 1000, currency)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
