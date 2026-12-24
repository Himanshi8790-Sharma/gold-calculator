'use client'

import { calculatePricePerGram, formatMoney } from '@/lib/gold'
import { GRAMS_PER_TROY_OUNCE, calculateSpotPerOzt } from '@/lib/goldMath'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'
import { useMarket } from '@/components/common/MarketProvider'

const karatMultipliers = [
  { label: '12K', factor: '0.500' },
  { label: '14K', factor: '0.5833' },
  { label: '16K', factor: '0.6667' },
  { label: '18K', factor: '0.750' },
  { label: '22K', factor: '0.9167' },
  { label: '24K', factor: '1.000' },
] as const

export default function PriceGuidePerGramFormulaSection() {
  const { quote, fx, currency } = useMarket()
  const spotPerOzt = calculateSpotPerOzt(quote.price, fx.rates[currency])
  const perGram24K = calculatePricePerGram(quote, fx, currency, 24)
  const perGram18K = calculatePricePerGram(quote, fx, currency, 18)

  return (
    <section
      id="price-per-gram-formula"
      aria-labelledby="per-gram-formula-title"
      className="scroll-mt-24 border-y border-line bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        <SectionIntro
          id="per-gram-formula-title"
          label="Conversion formula"
          title="How to Calculate Gold Price Per Gram"
        >
          Convert the gold spot price from troy ounces into grams, then adjust it by
          karat to find the gold value by purity.
        </SectionIntro>

        <div className="mx-auto max-w-4xl rounded-3xl border border-gold-border bg-cream/80 p-5 shadow-[0_10px_30px_rgba(23,37,84,0.06)] sm:p-8">
          <div className="rounded-2xl border border-gold/35 bg-white px-5 py-6 text-center">
            <p className="text-lg font-extrabold tracking-tight text-navy sm:text-2xl">
              24K Price / Gram = Spot Price / Troy Ounce ÷ 31.1034768
            </p>
            <p className="mt-2 text-xs text-muted sm:text-sm">
              1 troy ounce = {GRAMS_PER_TROY_OUNCE} grams. This gives the 24K gold price
              per gram before karat adjustments, fees or dealer margins.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="font-bold text-navy">Karat adjustment:</span>
            {karatMultipliers.map((k) => (
              <span
                key={k.label}
                className="rounded-full border border-gold-border bg-white px-2.5 py-1 font-semibold text-navy tabular-nums"
              >
                {k.label} × {k.factor}
              </span>
            ))}
          </div>

          <div className="mt-6 grid items-center gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
            <article className="rounded-2xl border border-line bg-white p-4 text-center">
              <span className="mx-auto grid size-10 place-items-center rounded-full bg-gold-soft text-gold-dark">
                <Icon name="coins" className="size-5" />
              </span>
              <h3 className="mt-2.5 text-sm font-bold text-navy">Gold Spot Price</h3>
              <p className="mt-1 text-base font-extrabold text-navy tabular-nums">
                {formatMoney(spotPerOzt, currency)}
              </p>
              <p className="text-xs text-muted">Quoted per troy oz</p>
            </article>

            <span
              aria-hidden="true"
              className="mx-auto text-2xl font-extrabold text-gold-dark"
            >
              ÷
            </span>

            <article className="rounded-2xl border border-line bg-white p-4 text-center">
              <span className="mx-auto grid size-10 place-items-center rounded-full bg-gold-soft text-gold-dark">
                <Icon name="scale" className="size-5" />
              </span>
              <h3 className="mt-2.5 text-sm font-bold text-navy">Troy Ounce</h3>
              <p className="mt-1 text-base font-extrabold text-navy tabular-nums">
                31.1035 g
              </p>
              <p className="text-xs text-muted">Precious metals standard</p>
            </article>

            <span
              aria-hidden="true"
              className="mx-auto text-2xl font-extrabold text-gold-dark"
            >
              =
            </span>

            <article className="rounded-2xl border border-gold/45 bg-gold-soft/65 p-4 text-center">
              <span className="mx-auto grid size-10 place-items-center rounded-full bg-navy text-gold-light">
                <Icon name="gold" className="size-5" />
              </span>
              <h3 className="mt-2.5 text-sm font-bold text-navy">24K Price / Gram</h3>
              <p className="mt-1 text-base font-extrabold text-navy tabular-nums">
                {formatMoney(perGram24K, currency)}
              </p>
              <p className="text-xs text-muted">Pure gold benchmark</p>
            </article>
          </div>

          <div className="mt-6 rounded-2xl bg-navy px-5 py-4 text-center text-white">
            <p className="text-sm font-extrabold text-gold-light tabular-nums sm:text-base">
              Live Example: {formatMoney(spotPerOzt, currency)} ÷ 31.1035 ={' '}
              {formatMoney(perGram24K, currency)} per gram
            </p>
            <p className="mt-1 text-xs text-[#d4deee] tabular-nums">
              For 18K gold: {formatMoney(perGram24K, currency)} × 0.75 ={' '}
              {formatMoney(perGram18K, currency)} per gram
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
