import Link from 'next/link'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const notes = [
  {
    icon: 'diamond',
    tag: 'Weighing',
    title: 'Count only the gold',
    text: 'Gemstones, pearls, steel springs and non-gold clasps add weight but no gold value. Remove or subtract them before you calculate.',
  },
  {
    icon: 'scale',
    tag: 'Units',
    title: 'Know which ounce you’re using',
    text: 'A troy ounce is 31.1035 g, while a regular ounce is 28.3495 g. If your scale shows regular ounces, convert them to grams first.',
  },
  {
    icon: 'info',
    tag: 'Pricing',
    title: 'An estimate isn’t an offer',
    text: 'Dealer margins, refining costs, collector premiums and local demand all affect real buy and sell prices.',
  },
  {
    icon: 'percent',
    tag: 'US Tax',
    title: 'Check your sales tax rate',
    text: 'Many US states exempt investment bullion, while jewelry is commonly taxed. Enter your own rate if tax applies.',
  },
  {
    icon: 'shield',
    tag: 'Privacy',
    title: 'Your inputs stay in your browser',
    text: 'No account is needed. The weight, purity and fees you enter are processed locally on your device.',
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
          Before you set our spot-based estimate against a quote from a jeweler, pawn
          shop or bullion dealer, run through these five checks.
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
                Try your weight, karat and dealer fees in both Buy Gold and Sell Gold
                modes to understand your calculator results.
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
