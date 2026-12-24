import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const resultItems = [
  {
    icon: 'trend',
    title: 'Estimated Gold Value (Melt)',
    description:
      'This is the value of the pure gold alone, worked out from its weight and the 24K spot rate. No charges or taxes are included.',
  },
  {
    icon: 'scale',
    title: 'Pure Gold Content (g & oz t)',
    description:
      'See how much pure gold your item holds, in both grams and troy ounces, once karat is taken into account.',
  },
  {
    icon: 'coins',
    title: '24K Spot Rate (/ oz t & / g)',
    description:
      'Check the 24K rate behind your result and its status: Live Price, Updating, Stale Price or Custom Price.',
  },
  {
    icon: 'percent',
    title: 'Making Charges & Sales Tax (Buy)',
    description:
      'In Buy Gold mode, these are added to melt value to show what a jeweler or dealer might charge at checkout.',
  },
  {
    icon: 'tag',
    title: 'Dealer Deduction & Fees (Sell)',
    description:
      'In Sell Gold mode, these come off the melt value. Enter the deduction as a percentage or a fixed amount to estimate your payout.',
  },
  {
    icon: 'check',
    title: 'Final Estimate vs. Estimated Payout',
    description:
      'Buying shows a Final Estimate (Purchase), while selling shows an Estimated Payout. If deductions exceed the gold’s value, the payout stops at zero.',
  },
] as const

export default function HowItWorksResultsGuideSection() {
  return (
    <section
      id="understanding-results"
      aria-labelledby="hiw-results-title"
      className={`${containerClass} scroll-mt-24 py-14 sm:py-18`}
    >
      <SectionIntro
        id="hiw-results-title"
        label="Reading your breakdown"
        title="Understanding Calculator Results"
      >
        Our gold calculator lists each part of your estimate on its own line in the
        right-side card, so you can see what the metal is worth and what has been added
        or taken away.
      </SectionIntro>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {resultItems.map(({ icon, title, description }) => (
          <article
            key={title}
            className="rounded-2xl border border-line bg-white p-5 shadow-[0_4px_14px_rgba(23,37,84,0.04)] transition-colors hover:border-gold"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-gold-soft text-gold-dark">
              <Icon name={icon} className="size-5" />
            </span>
            <h3 className="mt-4 text-base font-bold text-navy">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
