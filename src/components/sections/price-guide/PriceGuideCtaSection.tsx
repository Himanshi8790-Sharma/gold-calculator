import Link from 'next/link'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

export default function PriceGuideCtaSection() {
  return (
    <section
      aria-labelledby="pg-cta-title"
      className="bg-cream pt-12 pb-16 sm:pt-14 sm:pb-20"
    >
      <div className={containerClass}>
        <div className="relative isolate overflow-hidden rounded-3xl border border-navy-border bg-navy-deep px-6 py-12 text-center text-white shadow-[0_20px_54px_rgba(11,21,49,0.22)] sm:px-12 sm:py-16">
          {/* Subtle Gold Glow + Accent Strips */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 -z-10 size-[420px] -translate-x-1/2 rounded-full bg-gold/14 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-14 -z-10 h-80 w-20 rotate-[24deg] bg-gold/8"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-10 -z-10 h-80 w-14 rotate-[24deg] bg-gold/7"
          />

          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-bold tracking-[0.12em] text-gold-light uppercase">
            <Icon name="calculator" className="size-3.5" /> Ready to estimate
          </span>

          <h2
            id="pg-cta-title"
            className="mx-auto mt-5 max-w-2xl text-[clamp(1.85rem,3.6vw,2.9rem)] leading-tight font-extrabold tracking-[-0.04em] text-white"
          >
            Check Your Gold Value{' '}
            <span className="text-gold-light">in Seconds</span>
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[#d4deee]">
            Switch between Buy Gold and Sell Gold modes to calculate melt value, dealer
            deductions, making charges, and optional sales tax using live rates.
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href="/gold-calculator/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-bold text-navy-deep transition-colors hover:bg-gold-hover"
            >
              <Icon name="calculator" className="size-4" />
              Calculate Gold Value
              <Icon name="arrow" className="size-4" />
            </Link>

            <Link
              href="/how-it-works/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-navy-border bg-navy-surface px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-gold/60 hover:text-gold-light"
            >
              How It Works
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
