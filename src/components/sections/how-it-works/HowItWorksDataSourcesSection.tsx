import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const sources = [
  {
    icon: 'trend',
    title: 'Gold API (XAU/USD Spot)',
    meta: 'Checked every 60 seconds',
    description:
      'Supplies the benchmark 24K gold spot quote in US dollars per troy ounce, complete with a provider UTC timestamp.',
    href: 'https://gold-api.com/',
    linkLabel: 'Visit Gold API',
  },
  {
    icon: 'coins',
    title: 'Frankfurter Exchange Rates',
    meta: 'Daily reference FX rates',
    description:
      'Converts USD gold quotes into EUR, GBP, CAD, AUD, and INR using published daily reference exchange rates.',
    href: 'https://frankfurter.dev/',
    linkLabel: 'Visit Frankfurter',
  },
  {
    icon: 'clock',
    title: 'Transparent Quote Status Labels',
    meta: 'Live · Updating · Stale · Reference',
    description:
      'We clearly distinguish live quotes, delayed/stale quotes, offline fallback reference quotes, and custom spot overrides.',
    href: null,
    linkLabel: null,
  },
  {
    icon: 'shield',
    title: 'Custom Spot Price Override',
    meta: 'Optional user input',
    description:
      'Have a locked quote from a dealer or refiner? Enter your own 24K price per troy ounce and the calculator labels it as Custom Price.',
    href: null,
    linkLabel: null,
  },
] as const

export default function HowItWorksDataSourcesSection() {
  return (
    <section
      id="data-sources"
      aria-labelledby="hiw-sources-title"
      className={`${containerClass} scroll-mt-24 py-14 sm:py-18`}
    >
      <SectionIntro
        id="hiw-sources-title"
        label="Market data transparency"
        title="Gold Spot Price and Data Sources"
      >
        We pull benchmark spot quotes and exchange rates directly from public market
        data providers and clearly display quote freshness.
      </SectionIntro>

      <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
        {sources.map(({ icon, title, meta, description, href, linkLabel }) => (
          <article
            key={title}
            className="flex flex-col rounded-2xl border border-line bg-white p-6 shadow-[0_4px_14px_rgba(23,37,84,0.04)] transition-colors hover:border-gold"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-gold-soft text-gold-dark">
                <Icon name={icon} className="size-5" />
              </span>
              <span className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-bold text-navy">
                {meta}
              </span>
            </div>
            <h3 className="mt-4 text-lg font-bold text-navy">{title}</h3>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">
              {description}
            </p>
            {href && linkLabel && (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-gold-dark hover:underline"
              >
                {linkLabel} <Icon name="arrow" className="size-3.5" />
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
