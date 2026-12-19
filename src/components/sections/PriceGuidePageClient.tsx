'use client'

import { useState } from 'react'
import {
  calculatePricePerGram,
  currencyNames,
  formatMoney,
  gramsPerOunce,
  karats,
  type Currency,
} from '@/lib/gold'
import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import { Field, Select } from '@/components/common/FormFields'
import { useMarket } from '@/components/common/MarketProvider'
import PriceGuideSection from './PriceGuideSection'

export default function PriceGuidePageClient() {
  const [currency, setCurrency] = useState<Currency>('USD')
  const { quote, fx, fxLive, statusLabel } = useMarket()

  const reversedKarats = [...karats].reverse()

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
            Indicative spot metal values in {currency} before making charges and tax.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-[0_4px_16px_#17255408]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-[#fbf8ef] text-navy">
                <th className="px-5 py-4 font-bold">Purity</th>
                <th className="px-5 py-4 font-bold">Fineness</th>
                <th className="px-5 py-4 text-right font-bold">Per Gram (1 g)</th>
                <th className="px-5 py-4 text-right font-bold">Per 10 Grams</th>
                <th className="px-5 py-4 text-right font-bold">Per Pennyweight (dwt)</th>
                <th className="px-5 py-4 text-right font-bold">Per Troy Ounce (oz t)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {reversedKarats.map((karat) => {
                const perGram = calculatePricePerGram(quote, fx, currency, karat)
                return (
                  <tr key={karat} className="hover:bg-cream/60">
                    <td className="px-5 py-4 font-bold text-navy">{karat}K Gold</td>
                    <td className="px-5 py-4 text-muted">
                      {((karat / 24) * 100).toFixed(1)}%
                    </td>
                    <td className="px-5 py-4 text-right font-semibold text-navy">
                      {formatMoney(perGram, currency)}
                    </td>
                    <td className="px-5 py-4 text-right text-navy">
                      {formatMoney(perGram * 10, currency)}
                    </td>
                    <td className="px-5 py-4 text-right text-navy">
                      {formatMoney(perGram * (gramsPerOunce / 20), currency)}
                    </td>
                    <td className="px-5 py-4 text-right font-semibold text-[#805c17]">
                      {formatMoney(perGram * gramsPerOunce, currency)}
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
