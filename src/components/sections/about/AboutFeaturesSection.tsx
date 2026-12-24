import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const offerCards = [
  {
    icon: 'scale',
    title: 'Weight and Karat Options',
    description:
      "Enter your weight in grams, troy ounces, kilograms or pennyweight (DWT). Then tap 12K, 14K, 16K, 18K, 22K or 24K to match your item's purity.",
  },
  {
    icon: 'trend',
    title: 'Current Spot Rates',
    description:
      'See market reference prices in USD per troy ounce, with an update time and freshness badge. You can also enter your own spot price to test a different rate.',
  },
  {
    icon: 'coins',
    title: 'Currency Choices',
    description:
      "Our gold calculator's US default is USD. Estimates can also be shown in EUR, GBP, CAD, AUD or INR using daily reference exchange rates.",
  },
  {
    icon: 'calculator',
    title: 'Itemized Estimate',
    description:
      'View melt value separately from making charges, dealer deductions, extra fees and optional sales tax, so you can see what changes the total.',
  },
] as const

export default function AboutFeaturesSection() {
  return (
    <section
      id="what-we-offer"
      aria-labelledby="about-offers-title"
      className="scroll-mt-24 border-y border-line bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        <SectionIntro
          id="about-offers-title"
          label="CALCULATOR FEATURES"
          title="What Our Gold Calculator Online Can Do"
        >
          Each feature is designed to help you estimate and compare gold values with less
          guesswork, whether you're on a phone or a computer.
        </SectionIntro>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {offerCards.map(({ icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-gold-border bg-cream/65 p-6 shadow-[0_6px_18px_rgba(23,37,84,0.04)] transition-all hover:-translate-y-0.5 hover:border-gold hover:bg-white"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-navy text-gold-light">
                <Icon name={icon} className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-navy">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
