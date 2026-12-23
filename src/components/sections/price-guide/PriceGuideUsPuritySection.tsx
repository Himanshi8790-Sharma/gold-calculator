import { containerClass } from '@/lib/styles'
import SectionIntro from '@/components/common/SectionIntro'

const usPurityCards = [
  {
    karat: '24K',
    purity: '100% theoretical',
    stamp: '1000 / 999 / 999.9',
    usUse: 'Bullion bars and investment coins such as the American Gold Buffalo.',
    width: '100%',
  },
  {
    karat: '22K',
    purity: '91.67%',
    stamp: '916.67',
    usUse: 'Fine heritage jewelry and official US Mint American Gold Eagle coins.',
    width: '91.67%',
  },
  {
    karat: '18K',
    purity: '75%',
    stamp: '750',
    usUse: 'Luxury fine jewelry, designer rings, and high-end watches.',
    width: '75%',
  },
  {
    karat: '16K',
    purity: '66.67%',
    stamp: '667',
    usUse: 'Mid-high karat specialty pieces balancing rich color and strength.',
    width: '66.67%',
  },
  {
    karat: '14K',
    purity: '58.33%',
    stamp: '583.33',
    usUse: 'Most popular US everyday jewelry — durable rings, chains, and bracelets.',
    width: '58.33%',
  },
  {
    karat: '12K',
    purity: '50.00%',
    stamp: '500',
    usUse: 'Vintage and specialty durable gold alloy items.',
    width: '50%',
  },
] as const

export default function PriceGuideUsPuritySection() {
  return (
    <section
      id="us-purity-guide"
      aria-labelledby="us-purity-title"
      className={`${containerClass} scroll-mt-24 py-14 sm:py-18`}
    >
      <SectionIntro
        id="us-purity-title"
        label="Gold purity guide for US buyers"
        title="Understanding Gold Karats and Purity"
      >
        Know which karat stamps are most common across US jewelry counters, bullion
        dealers, and mint coins before you compare prices.
      </SectionIntro>

      <div className="mb-8 overflow-hidden rounded-2xl border border-gold-border bg-navy-deep shadow-[0_14px_34px_rgba(23,37,84,0.12)]">
        <div className="relative">
          <img
            src="/gold-purity-rings.jpg"
            width={1280}
            height={720}
            alt="Four yellow gold rings arranged from 14K to 24K showing progressively richer gold tones"
            className="h-56 w-full object-cover object-center sm:h-72"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/40 to-transparent pt-10 pb-4">
            <div className="mx-auto grid max-w-3xl grid-cols-4 px-4 text-center text-xs font-bold tracking-[0.08em] text-gold-light sm:text-sm">
              <span>14K Gold</span>
              <span>18K Gold</span>
              <span>22K Gold</span>
              <span>24K Gold</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {usPurityCards.map(({ karat, purity, stamp, usUse, width }) => (
          <article
            key={karat}
            className="rounded-2xl border border-line bg-white p-5 shadow-[0_4px_14px_rgba(23,37,84,0.04)] transition-colors hover:border-gold"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex rounded-lg bg-gold-soft px-3 py-1 text-base font-extrabold text-navy">
                {karat}
              </span>
              <span className="text-sm font-extrabold text-gold-dark tabular-nums">
                {purity}
              </span>
            </div>
            <div
              aria-hidden="true"
              className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-cream"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-navy to-gold"
                style={{ width }}
              />
            </div>
            <p className="mt-2 text-xs font-semibold text-muted">Stamp: {stamp}</p>
            <p className="mt-2 text-sm leading-relaxed text-navy">{usUse}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
