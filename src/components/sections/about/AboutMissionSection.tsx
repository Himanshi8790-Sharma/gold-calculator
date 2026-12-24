import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

const missionPoints = [
  "Know your gold's metal value before you accept or pay a price",
  'Use a gold calculator US visitors can understand without technical knowledge',
  'See how each part of your estimate adds up',
  'Start right away, with no account to create',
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
            width={1344}
            height={756}
            alt="Gold jewelry and bullion coins weighed on a digital precision scale"
            loading="lazy"
            decoding="async"
            className="aspect-video w-full object-cover object-center"
          />
        </figure>

        <div className="min-w-0">
          <p className={kickerClass}>OUR PURPOSE</p>
          <h2 id="about-mission-title" className={`mt-2 ${h2Class}`}>
            Why We Built Our Gold Calculator Online
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Working out gold value by hand means juggling karats, weight units and changing
            market prices. We created this gold calculator to do that math for you, giving
            US buyers, sellers and collectors a clear estimate to use before they talk to a
            jeweler or dealer.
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
