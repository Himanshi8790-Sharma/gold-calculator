import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const offerCards = [
  {
    icon: 'scale',
    title: 'Gold Weight & Purity',
    description:
      'Switch between grams, troy ounces, kilograms, and pennyweight (DWT) with clickable 12K, 14K, 16K, 18K, 22K, and 24K purity cards.',
  },
  {
    icon: 'trend',
    title: 'Live Gold Prices',
    description:
      'Market reference spot rates in USD per troy ounce with visible update timestamps, freshness badges, and custom spot override.',
  },
  {
    icon: 'coins',
    title: 'Multiple Currencies',
    description:
      'View estimates in USD (default) or convert instantly into EUR, GBP, CAD, AUD, and INR using daily reference FX rates.',
  },
  {
    icon: 'calculator',
    title: 'Price Breakdown',
    description:
      'Clearly separate raw gold melt value from making charges, dealer deductions, additional fees, and optional sales tax.',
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
          label="What our calculator offers"
          title="What You Can Do With Our Gold Calculator"
        >
          Practical tools built to help you estimate and compare gold values clearly from
          any desktop or mobile device.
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
