import Link from 'next/link'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const notes = [
  {
    icon: 'diamond',
    tag: 'Weighing',
    title: 'Exclude stones and non-gold parts',
    text: 'Gemstones, pearls, steel springs, and non-gold clasps add weight that does not count toward gold melt value.',
  },
  {
    icon: 'scale',
    tag: 'Units',
    title: 'Troy ounces differ from regular ounces',
    text: 'Precious metals use troy ounces (31.1035 g), not kitchen ounces (28.3495 g). Convert regular ounces to grams first.',
  },
  {
    icon: 'info',
    tag: 'Pricing',
    title: 'Estimates are not guaranteed offers',
    text: 'Real-world buy and sell prices vary by dealer margins, refining costs, numismatic premiums, and local demand.',
  },
  {
    icon: 'percent',
    tag: 'US Tax',
    title: 'Sales tax varies by state and product',
    text: 'Investment bullion is exempt in many US states while jewelry is commonly taxed. Enter a manual tax rate if applicable.',
  },
  {
    icon: 'shield',
    tag: 'Privacy',
    title: 'Private browser-based calculations',
    text: 'No account is needed, and your weight, purity, fees, and estimate inputs stay locally inside your browser.',
  },
] as const

export default function HowItWorksNotesSection() {
  return (
    <section
      id="important-notes"
      aria-labelledby="hiw-notes-title"
      className="scroll-mt-24 border-y border-line bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        <SectionIntro
          id="hiw-notes-title"
          label="Before you buy or sell"
          title="Important Things to Know About Gold Estimates"
        >
          Keep these five practical checks in mind when comparing our spot-based
          estimate with a quote from a jeweler, pawn shop, or bullion dealer.
        </SectionIntro>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {notes.map(({ icon, tag, title, text }) => (
            <article
              key={title}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-gold-border bg-white p-6 shadow-[0_6px_18px_rgba(23,37,84,0.04)] transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_12px_28px_rgba(23,37,84,0.08)]"
            >
              <div
                aria-hidden="true"
                className="h-1 w-10 rounded-full bg-gradient-to-r from-gold-dark to-gold transition-all group-hover:w-16"
              />
              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="grid size-10 place-items-center rounded-xl bg-gold-soft text-gold-dark transition-colors group-hover:bg-navy group-hover:text-gold-light">
                  <Icon name={icon} className="size-5" />
                </span>
                <span className="rounded-full border border-gold-border bg-cream px-2.5 py-0.5 text-[11px] font-bold tracking-[0.04em] text-muted uppercase">
                  {tag}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold leading-snug text-navy">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </article>
          ))}

          {/* 6th Card for Symmetrical 3x2 Grid */}
          <article className="relative isolate flex flex-col justify-between overflow-hidden rounded-2xl border border-navy-border bg-navy-deep p-6 text-white shadow-[0_12px_30px_rgba(11,21,49,0.18)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 -z-10 size-48 rounded-full bg-gold/15 blur-2xl"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/12 px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] text-gold-light uppercase">
                <Icon name="sparkles" className="size-3.5" /> Quick Check
              </span>
              <h3 className="mt-4 text-lg font-bold leading-snug text-white">
                Compare Before You Decide
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#d4deee]">
                Test your exact weight, purity, and dealer fees side by side in Buy Gold
                and Sell Gold modes.
              </p>
            </div>
            <Link
              href="/gold-calculator/"
              className="mt-5 inline-flex min-h-10 w-fit items-center gap-2 rounded-xl bg-gold px-4 py-2 text-sm font-bold text-navy-deep transition-colors hover:bg-gold-hover"
            >
              Open Calculator <Icon name="arrow" className="size-4" />
            </Link>
          </article>
        </div>
      </div>
    </section>
  )
}
