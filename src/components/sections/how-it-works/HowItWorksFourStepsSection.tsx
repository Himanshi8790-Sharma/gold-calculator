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
      'Weigh your gold and enter the figure in grams, troy ounces, kilograms or pennyweight (DWT). If you change units, the value converts automatically.',
  },
  {
    num: '2',
    icon: 'diamond',
    title: 'Purity',
    badge: '12K – 24K',
    description:
      'Find the karat stamp on your item and tap the matching card: 12K, 14K, 16K, 18K, 22K or 24K. This sets how much of its weight is pure gold.',
  },
  {
    num: '3',
    icon: 'trend',
    title: 'Live Gold Rate',
    badge: 'USD / oz t',
    description:
      'We fetch the current 24K spot price per troy ounce from Gold API. You can also type in your own spot price.',
  },
  {
    num: '4',
    icon: 'calculator',
    title: 'Formula & Result',
    badge: 'Melt · Buy · Sell',
    description:
      'Your pure gold weight is multiplied by the 24K price per gram. Making charges, dealer deductions, fees and sales tax are then listed separately where they apply.',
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
          Whether you&apos;re checking a Buy Gold or Sell Gold price, our gold
          calculator takes you through the same four steps.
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
