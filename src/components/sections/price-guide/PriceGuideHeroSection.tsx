'use client'

import Link from 'next/link'
import { currencyNames, type Currency } from '@/lib/gold'
import { containerClass, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import { useMarket } from '@/components/common/MarketProvider'

export default function PriceGuideHeroSection() {
  const { currency, setCurrency } = useMarket()

  return (
    <section className="relative isolate overflow-hidden bg-navy-deep text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 -z-10 size-96 rounded-full bg-gold/12 blur-3xl"
      />
      <div className={`${containerClass} py-12 sm:py-16`}>
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-[#b9c6df]">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-gold-light hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-white">Gold Price Guide</li>
          </ol>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className={`${kickerClass} !text-gold-light`}>Market snapshot</p>
            <h1 className="mt-2 text-[clamp(2.1rem,4.2vw,3.35rem)] leading-[1.06] font-extrabold tracking-[-0.04em]">
              Gold Price Guide: Gold Price Per Gram by Karat
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#d4deee]">
              Check today&apos;s gold price per gram for 12K, 14K, 16K, 18K, 22K, and
              24K gold. Compare gold value by purity and weight unit in USD and other
              major currencies.
            </p>
          </div>

          <div className="w-full rounded-2xl border border-navy-border bg-navy-panel/90 p-3.5 sm:w-64">
            <label className="grid gap-1.5 text-xs font-bold tracking-[0.06em] text-gold-light uppercase">
              Display Currency
              <span className="relative block">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as Currency)}
                  className="h-11 w-full appearance-none rounded-xl border border-navy-border bg-navy-surface py-2 pr-9 pl-3 text-sm font-semibold normal-case tracking-normal text-white transition-colors hover:border-gold/60 focus:border-gold-light focus:outline-none"
                >
                  {Object.entries(currencyNames).map(([code, name]) => (
                    <option key={code} value={code} className="bg-navy-deep text-white">
                      {code} – {name}
                    </option>
                  ))}
                </select>
                <Icon
                  name="down"
                  className="pointer-events-none absolute top-3.5 right-3 size-4 text-gold-light"
                />
              </span>
            </label>
          </div>
        </div>
      </div>
    </section>
  )
}
