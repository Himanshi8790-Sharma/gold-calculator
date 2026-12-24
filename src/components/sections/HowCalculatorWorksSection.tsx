import { howItWorksStepsHome } from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

export default function HowCalculatorWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-works-title"
      className="scroll-mt-24 border-y border-line bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        <SectionIntro
          id="how-works-title"
          label="Step-by-step process"
          title="How the Gold Calculator Works"
        >
          Our gold price calculator turns your item&apos;s weight and karat into a clear,
          market-based estimate in four simple steps.
        </SectionIntro>

        <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 right-12 left-12 hidden h-0.5 bg-gradient-to-r from-gold-border via-gold to-gold-border lg:block"
          />

          {howItWorksStepsHome.map(({ step, icon, title, description }) => (
            <article
              key={step}
              className="group relative flex flex-col rounded-2xl border border-gold-border bg-cream/65 p-6 transition-all hover:-translate-y-0.5 hover:border-gold hover:bg-white hover:shadow-[0_12px_28px_rgba(23,37,84,0.08)]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="relative z-10 grid size-12 place-items-center rounded-xl border border-gold/30 bg-gold-soft text-gold-dark transition-colors group-hover:bg-gold group-hover:text-navy-deep">
                  <Icon name={icon} className="size-6" />
                </span>
                <span className="text-2xl font-extrabold tracking-tight text-gold/75 tabular-nums">
                  {step}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-bold tracking-tight text-navy">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </article>
          ))}
        </div>

        <div className="mt-7 rounded-2xl border border-gold-border bg-gold-tint px-5 py-4 text-center text-sm leading-relaxed text-navy sm:px-6 sm:text-base">
          <span className="font-bold text-gold-dark">Formula:</span>{' '}
          <strong className="font-bold">Base Gold Value</strong> = Weight (g) × (Karat ÷
          24) × 24K Spot Price per Gram. Example: 10 g of 22K gold at $115.58 per gram = 10
          × (22 ÷ 24) × 115.58 = $1,059.48
        </div>
      </div>
    </section>
  )
}
