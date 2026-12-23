import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const pillars = [
  {
    icon: 'diamond',
    title: 'Gold Purity (Karat)',
    description:
      'The share of pure gold inside an item versus alloy metals such as silver, copper, or zinc (Karat ÷ 24).',
  },
  {
    icon: 'scale',
    title: 'Weight',
    description:
      'The exact mass of the gold alloy — normalized internally to grams from grams, troy ounces, kilograms, or DWT.',
  },
  {
    icon: 'trend',
    title: 'Live Spot Price',
    description:
      'The benchmark global market price of 24K gold quoted per troy ounce (31.1034768 grams).',
  },
] as const

const formulas = [
  {
    label: 'Pure Gold Weight',
    equation: 'Weight in grams × (Karat ÷ 24)',
  },
  {
    label: '24K Price per Gram',
    equation: 'Spot Price per Troy Ounce ÷ 31.1034768',
  },
  {
    label: 'Estimated Melt Value',
    equation: 'Pure Gold Weight × 24K Price per Gram',
  },
  {
    label: 'Buy Gold Estimate',
    equation: 'Melt Value + Making Charges + Additional Fees + Sales Tax',
  },
  {
    label: 'Sell Gold Payout',
    equation: 'Melt Value − Dealer Deduction − Additional Fees',
  },
] as const

export default function HowItWorksFormulaSection() {
  return (
    <section
      id="calculation-formula"
      aria-labelledby="hiw-formula-title"
      className={`${containerClass} scroll-mt-24 py-14 sm:py-18`}
    >
      <SectionIntro
        id="hiw-formula-title"
        label="Core pricing formula"
        title="Gold Value Calculation Formula"
      >
        Deconstructing gold value into the three pillars used across precious metals
        markets worldwide.
      </SectionIntro>

      <div className="grid gap-5 md:grid-cols-3">
        {pillars.map(({ icon, title, description }) => (
          <article
            key={title}
            className="rounded-2xl border border-gold-border bg-white p-6 text-center shadow-[0_6px_20px_rgba(23,37,84,0.05)]"
          >
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-gold-soft text-gold-dark">
              <Icon name={icon} className="size-7" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-navy">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
          </article>
        ))}
      </div>

      <div className="mt-7 overflow-hidden rounded-2xl border border-navy-border bg-navy-deep p-5 text-white shadow-[0_14px_36px_rgba(11,21,49,0.2)] sm:p-7">
        <p className="mb-4 text-center text-xs font-bold tracking-[0.12em] text-gold-light uppercase">
          Exact Formulas Used by Our Calculator
        </p>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {formulas.map(({ label, equation }) => (
            <div
              key={label}
              className="rounded-xl border border-navy-border bg-navy-panel/90 p-4"
            >
              <p className="text-xs font-bold text-gold-light uppercase">{label}</p>
              <p className="mt-1.5 text-sm font-semibold text-white">{equation}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-xs text-[#b9c6df]">
          Every reputable buyer and dealer starts from this same metal-value baseline,
          making it easier to compare quotes transparently.
        </p>
      </div>
    </section>
  )
}
