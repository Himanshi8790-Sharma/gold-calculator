import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

const missionPoints = [
  'Help users understand gold value before buying or selling',
  'Make gold price estimation simple and accessible',
  'Provide transparent pricing breakdowns',
  'No account or registration required',
] as const

export default function AboutMissionSection() {
  return (
    <section
      id="why-we-built-this"
      aria-labelledby="about-mission-title"
      className={`${containerClass} scroll-mt-24 py-14 sm:py-18`}
    >
      <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
        <figure className="overflow-hidden rounded-2xl border border-gold-border bg-navy-deep shadow-[0_14px_34px_rgba(23,37,84,0.14)]">
          <img
            src="/gold-jewelry-scale.jpg"
            width={1280}
            height={720}
            alt="Gold jewelry and bullion coins weighed on a digital precision scale"
            className="aspect-video w-full object-cover object-center"
          />
        </figure>

        <div className="min-w-0">
          <p className={kickerClass}>Why we built this tool</p>
          <h2 id="about-mission-title" className={`mt-2 ${h2Class}`}>
            Why We Created GoldsCalculator
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Checking what a gold item is worth should not require confusing unit math,
            sign-up walls, or hidden formulas. GoldsCalculator.us.com gives buyers,
            sellers, and collectors a straightforward starting point grounded in market
            spot data.
          </p>

          <ul className="mt-6 grid gap-3">
            {missionPoints.map((point) => (
              <li
                key={point}
                className="flex items-center gap-3 rounded-xl border border-gold-border bg-white px-4 py-3 text-sm font-semibold text-navy shadow-[0_4px_12px_rgba(23,37,84,0.04)]"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gold-soft text-gold-dark">
                  <Icon name="check" className="size-4" />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
