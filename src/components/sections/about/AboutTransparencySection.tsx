import Link from 'next/link'
import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

const transparencyItems = [
  {
    icon: 'trend',
    title: 'Where Gold Prices Come From',
    text: 'Our 24K benchmark uses XAU/USD spot quotes from Gold API. While the page stays open, the gold calculator checks for a new quote every minute.',
  },
  {
    icon: 'coins',
    title: 'How We Convert Currencies',
    text: 'For estimates outside US dollars, we apply daily reference exchange rates from Frankfurter.',
  },
  {
    icon: 'clock',
    title: 'How Fresh Each Rate Is',
    text: "Rates carry a UTC timestamp and a status label (Live, Updating, Stale, Reference or Custom), so you know what you're looking at.",
  },
  {
    icon: 'info',
    title: 'What an Estimate Means',
    text: "Results from our gold calculator online are for information only. They aren't financial advice, a professional appraisal or a promised offer.",
  },
  {
    icon: 'scale',
    title: 'Why Dealer Quotes Differ',
    text: "A dealer's price may reflect margins, fabrication fees, refining costs, taxes and local demand. Compare more than one quote before you buy or sell.",
  },
] as const

export default function AboutTransparencySection() {
  return (
    <section
      id="transparency"
      aria-labelledby="about-transparency-title"
      className="bg-cream py-14 sm:py-18"
    >
      <div className={containerClass}>
        <div className="relative isolate overflow-hidden rounded-3xl border border-navy-border bg-navy-deep p-6 text-white shadow-[0_20px_54px_rgba(11,21,49,0.22)] sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-gold/12 blur-3xl"
          />

          <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.15fr] lg:gap-12">
            <div>
              <p className={`${kickerClass} !text-gold-light`}>
                HOW WE EARN YOUR TRUST
              </p>
              <h2 id="about-transparency-title" className={`mt-2 ${h2Class} !text-white`}>
                Gold Calculator US: Clear Data, Honest Limits
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#d4deee]">
                A number is only useful if you know what's behind it. Our About Us promise
                is simple: we show where our gold calculator gets its data and explain what
                an estimate can't tell you.
              </p>

              <figure className="mt-6 overflow-hidden rounded-2xl border border-navy-border bg-navy-panel">
                <img
                  src="/gold-bullion.webp"
                  width={1200}
                  height={800}
                  alt="Fine gold bullion bars"
                  loading="lazy"
                  decoding="async"
                  className="h-48 w-full object-cover object-center sm:h-56"
                />
              </figure>

              <Link
                href="/contact-us/"
                className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-bold text-navy-deep transition-colors hover:bg-gold-hover"
              >
                Questions About Our Calculator? Contact Us
                <Icon name="arrow" className="size-4" />
              </Link>
            </div>

            <ul className="grid gap-3">
              {transparencyItems.map(({ icon, title, text }) => (
                <li
                  key={title}
                  className="flex items-start gap-3.5 rounded-2xl border border-navy-border bg-navy-panel/90 p-4 sm:p-5"
                >
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold-light">
                    <Icon name={icon} className="size-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white sm:text-base">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#d4deee]">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
