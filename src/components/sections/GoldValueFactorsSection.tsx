import { goldValueFactors } from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

export default function GoldValueFactorsSection() {
  return (
    <section
      id="gold-value-factors"
      aria-labelledby="value-factors-title"
      className="scroll-mt-24 border-y border-line bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        <SectionIntro
          id="value-factors-title"
          label="Factors that affect gold value"
          title="What Determines the Value of Gold?"
        >
          Four key factors shape every gold estimate. Understanding them helps you use a
          gold calculator correctly and compare quotes with confidence.
        </SectionIntro>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {goldValueFactors.map(({ number, icon, title, description }) => (
            <article
              key={title}
              className="relative flex flex-col overflow-hidden rounded-2xl border border-gold-border bg-cream/60 p-6 transition-colors hover:border-gold hover:bg-white"
            >
              <div
                aria-hidden="true"
                className="h-1 w-12 rounded-full bg-gradient-to-r from-gold-dark to-gold"
              />
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-navy text-gold-light">
                  <Icon name={icon} className="size-5" />
                </span>
                <span className="text-sm font-extrabold tracking-widest text-gold-dark/70 tabular-nums">
                  {number}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-bold tracking-tight text-navy">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
