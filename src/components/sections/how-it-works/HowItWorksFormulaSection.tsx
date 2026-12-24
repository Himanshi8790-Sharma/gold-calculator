import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const pillars = [
  {
    icon: 'diamond',
    title: 'Gold Purity (Karat)',
    description:
      'Karat tells you how much of an item is pure gold, with the rest made up of metals such as silver, copper or zinc. Divide the karat by 24 to get the pure share.',
  },
  {
    icon: 'scale',
    title: 'Weight',
    description:
      'This is the weight of the gold alloy itself. Grams, troy ounces, kilograms and DWT are all converted to grams before the math begins.',
  },
  {
    icon: 'trend',
    title: 'Live Spot Price',
    description:
      'This is the global market benchmark for pure gold, quoted per troy ounce (31.1034768 grams).',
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
        Three inputs decide what your gold&apos;s metal content is worth: karat, weight
        and spot price. Here&apos;s how our gold calculator puts them together.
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
          The Formulas Behind Our Calculator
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
          Melt value is a common starting point for gold quotes, so use it as your
          baseline when comparing buyers and dealers.
        </p>
      </div>
    </section>
  )
}
