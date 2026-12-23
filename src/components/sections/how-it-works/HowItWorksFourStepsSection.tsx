import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const fourSteps = [
  {
    num: '1',
    icon: 'scale',
    title: 'Weight',
    badge: 'e.g. 10.00 g',
    description:
      'Enter the weight of your gold item in grams, troy ounces, kilograms, or pennyweight (DWT). Switching units auto-converts the value.',
  },
  {
    num: '2',
    icon: 'diamond',
    title: 'Purity',
    badge: '12K – 24K',
    description:
      'Select your item’s stamped karat purity card (12K, 14K, 16K, 18K, 22K, or 24K) to determine its pure gold share.',
  },
  {
    num: '3',
    icon: 'trend',
    title: 'Live Gold Rate',
    badge: 'USD / oz t',
    description:
      'The calculator pulls the current 24K spot rate per troy ounce from Gold API — or lets you enter a custom spot price.',
  },
  {
    num: '4',
    icon: 'calculator',
    title: 'Formula & Result',
    badge: 'Melt · Buy · Sell',
    description:
      'Multiplies pure gold weight by the 24K price per gram, then separates making charges, dealer deductions, fees, and sales tax.',
  },
] as const

export default function HowItWorksFourStepsSection() {
  return (
    <section
      id="four-steps"
      aria-labelledby="four-steps-title"
      className="scroll-mt-24 border-b border-line bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        <SectionIntro
          id="four-steps-title"
          label="Simple inputs, clear math"
          title="Four Steps to Calculate Gold Value"
        >
          Every estimate follows the same four transparent steps for both Buy Gold and
          Sell Gold calculations.
        </SectionIntro>

        <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 right-12 left-12 hidden h-0.5 bg-gradient-to-r from-gold-border via-gold to-gold-border lg:block"
          />

          {fourSteps.map(({ num, icon, title, badge, description }) => (
            <article
              key={num}
              className="relative flex flex-col rounded-2xl border border-gold-border bg-cream/65 p-5 shadow-[0_6px_18px_rgba(23,37,84,0.04)] transition-all hover:-translate-y-0.5 hover:border-gold hover:bg-white sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="relative z-10 grid size-11 place-items-center rounded-xl bg-navy text-gold-light">
                  <Icon name={icon} className="size-5" />
                </span>
                <span className="rounded-full border border-gold/35 bg-gold-soft px-2.5 py-0.5 text-xs font-extrabold text-gold-dark tabular-nums">
                  Step {num}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-bold text-navy">{title}</h3>
              <span className="mt-1.5 inline-flex w-fit rounded-lg border border-gold-border bg-white px-2.5 py-1 text-xs font-bold text-navy tabular-nums">
                {badge}
              </span>
              <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
