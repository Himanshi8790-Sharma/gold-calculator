import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const resultItems = [
  {
    icon: 'trend',
    title: 'Estimated Gold Value (Melt)',
    description:
      'The theoretical raw metal value based solely on pure gold weight and the 24K spot rate. Charges and taxes are never mixed into this figure.',
  },
  {
    icon: 'scale',
    title: 'Pure Gold Content (g & oz t)',
    description:
      'Shows exactly how many grams and troy ounces of pure gold exist inside your alloy item after accounting for karat purity.',
  },
  {
    icon: 'coins',
    title: '24K Spot Rate (/ oz t & / g)',
    description:
      'Displays the active 24K benchmark quote used in your calculation along with its status (Live Price, Updating, Stale Price, or Custom Price).',
  },
  {
    icon: 'percent',
    title: 'Making Charges & Sales Tax (Buy)',
    description:
      'Added on top of melt value in Buy Gold mode to estimate what a retail jeweler or dealer may charge at checkout.',
  },
  {
    icon: 'tag',
    title: 'Dealer Deduction & Fees (Sell)',
    description:
      'Subtracted from melt value in Sell Gold mode (percentage or fixed currency amount) to estimate a realistic buyer payout.',
  },
  {
    icon: 'check',
    title: 'Final Estimate vs. Estimated Payout',
    description:
      'Buy Gold shows your Final Estimate (Purchase), while Sell Gold shows your Estimated Payout — never negative (clamped cleanly at zero).',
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
        title="Understanding the Gold Calculator Results"
      >
        Every line item in the right-side estimate card is separated clearly so you can
        tell metal value apart from fees, deductions, and taxes.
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
