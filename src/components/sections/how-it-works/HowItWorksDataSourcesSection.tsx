import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const sources = [
  {
    icon: 'trend',
    title: 'Gold API (XAU/USD Spot)',
    meta: 'Checked every 60 seconds',
    description:
      'Gold API provides the 24K benchmark in US dollars per troy ounce, along with its own UTC timestamp. This is the rate our gold calculator builds on.',
    href: 'https://gold-api.com/',
    linkLabel: 'Visit Gold API',
  },
  {
    icon: 'coins',
    title: 'Frankfurter Exchange Rates',
    meta: 'Daily reference FX rates',
    description:
      'Frankfurter’s published daily rates convert the USD quote into EUR, GBP, CAD, AUD or INR.',
    href: 'https://frankfurter.dev/',
    linkLabel: 'Visit Frankfurter',
  },
  {
    icon: 'clock',
    title: 'Quote Status Labels',
    meta: 'Live · Updating · Stale · Reference',
    description:
      'Labels show whether a quote is live, refreshing, delayed or an offline fallback. A price you enter yourself is marked separately, so check the label before relying on your calculator results.',
    href: null,
    linkLabel: null,
  },
  {
    icon: 'shield',
    title: 'Custom Spot Price Override',
    meta: 'Optional user input',
    description:
      'Holding a locked quote from a dealer or refiner? Enter it as your 24K price per troy ounce, and the result will be labeled Custom Price.',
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
        Every gold value calculation depends on good data. We take spot quotes and
        exchange rates from public providers and show you how current each figure is.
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
