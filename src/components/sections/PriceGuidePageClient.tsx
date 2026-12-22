'use client'

import { useState } from 'react'
import {
  calculatePricePerGram,
  currencyNames,
  formatMoney,
  gramsPerOunce,
  type Currency,
} from '@/lib/gold'
import {
  GRAMS_PER_GRAIN,
  GRAMS_PER_PENNYWEIGHT,
  calculateRatePerGram,
  type PurityInput,
} from '@/lib/goldMath'
import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import { Field, Select } from '@/components/common/FormFields'
import { useMarket } from '@/components/common/MarketProvider'
import PriceGuideSection from './PriceGuideSection'

const priceGuideTableRows: readonly {
  label: string
  purityText: string
  stamp: string
  purity: PurityInput
}[] = [
  { label: '24K Gold', purityText: '100% theoretical', stamp: '1000 theoretical', purity: { mode: 'karat', karat: 24 } },
  { label: '999.9 Fine', purityText: '99.99% actual', stamp: '999.9', purity: { mode: 'fineness', fineness: 999.9 } },
  { label: '999 Fine', purityText: '99.90% actual', stamp: '999', purity: { mode: 'fineness', fineness: 999 } },
  { label: '22K Gold', purityText: '91.667% theoretical', stamp: '916.67', purity: { mode: 'karat', karat: 22 } },
  { label: '18K Gold', purityText: '75% theoretical', stamp: '750', purity: { mode: 'karat', karat: 18 } },
  { label: '16K Gold', purityText: '66.667% theoretical', stamp: '667', purity: { mode: 'karat', karat: 16 } },
  { label: '14K 585', purityText: '58.50% actual', stamp: '585', purity: { mode: 'fineness', fineness: 585 } },
  { label: '14K Gold', purityText: '58.333% theoretical', stamp: '583.33', purity: { mode: 'karat', karat: 14 } },
  { label: '12K Gold', purityText: '50.00% theoretical', stamp: '500', purity: { mode: 'karat', karat: 12 } },
]

export default function PriceGuidePageClient() {
  const { quote, fx, fxLive, statusLabel, currency, setCurrency } = useMarket()

  return (
    <>
      <div className="border-b border-line bg-white">
        <div
          className={`${containerClass} flex flex-wrap items-center justify-between gap-4 py-5`}
        >
          <div>
            <p className="font-bold text-navy">Display currency</p>
            <p className="text-sm text-muted">
              Update all gold spot rate cards and the purity table below.
            </p>
          </div>
          <div className="w-full sm:w-64">
            <Field title="Currency">
              <Select
                value={currency}
                onChange={(value) => setCurrency(value as Currency)}
              >
                {Object.entries(currencyNames).map(([code, name]) => (
                  <option key={code} value={code}>
                    {code} – {name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      </div>

      <PriceGuideSection
        currency={currency}
        quote={quote}
        fx={fx}
        fxLive={fxLive}
        statusLabel={statusLabel}
      />

      <section className={`${containerClass} pb-16`}>
        <div className="mb-5">
          <p className={kickerClass}>Full purity table</p>
          <h2 className={`mt-2 ${h2Class}`}>Gold Rates by Karat &amp; Weight</h2>
          <p className="mt-2 text-sm text-muted">
            Indicative spot metal values in {currency} before dealer premiums, making
            charges, and sales tax. Includes separate rows for actual 585, 999, and 999.9
            fineness.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-[0_4px_16px_#17255408]">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-[#fbf8ef] text-navy">
                <th className="px-4 py-4 font-bold">Purity</th>
                <th className="px-4 py-4 font-bold">Fineness</th>
                <th className="px-4 py-4 text-right font-bold">Per Grain (gr)</th>
                <th className="px-4 py-4 text-right font-bold">Per Gram (1 g)</th>
                <th className="px-4 py-4 text-right font-bold">Per DWT</th>
                <th className="px-4 py-4 text-right font-bold">Per Troy Oz (oz t)</th>
                <th className="px-4 py-4 text-right font-bold">Per Kilogram (kg)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {priceGuideTableRows.map((row) => {
                const perGram =
                  row.purity.mode === 'karat'
                    ? calculatePricePerGram(quote, fx, currency, row.purity.karat)
                    : calculateRatePerGram(quote.price, fx.rates[currency], row.purity)
                return (
                  <tr key={row.label} className="hover:bg-cream/60">
                    <td className="px-4 py-4 font-bold text-navy">{row.label}</td>
                    <td className="px-4 py-4 text-muted">
                      {row.purityText}
                      <span className="block text-xs">Stamp: {row.stamp}</span>
                    </td>
                    <td className="px-4 py-4 text-right text-navy">
                      {formatMoney(perGram * GRAMS_PER_GRAIN, currency)}
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-navy">
                      {formatMoney(perGram, currency)}
                    </td>
                    <td className="px-4 py-4 text-right text-navy">
                      {formatMoney(perGram * GRAMS_PER_PENNYWEIGHT, currency)}
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-gold-dark">
                      {formatMoney(perGram * gramsPerOunce, currency)}
                    </td>
                    <td className="px-4 py-4 text-right text-navy">
                      {formatMoney(perGram * 1000, currency)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
