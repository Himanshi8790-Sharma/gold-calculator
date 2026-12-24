import Link from 'next/link'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

export default function HowItWorksCtaSection() {
  return (
    <section
      aria-labelledby="hiw-cta-title"
      className="bg-cream pt-12 pb-16 sm:pt-14 sm:pb-20"
    >
      <div className={containerClass}>
        <div className="relative isolate overflow-hidden rounded-3xl border border-navy-border bg-navy-deep px-6 py-12 text-center text-white shadow-[0_20px_54px_rgba(11,21,49,0.22)] sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 -z-10 size-[420px] -translate-x-1/2 rounded-full bg-gold/14 blur-3xl"
          />

          <h2
            id="hiw-cta-title"
            className="mx-auto max-w-2xl text-[clamp(1.85rem,3.6vw,2.9rem)] leading-tight font-extrabold tracking-[-0.04em] text-white"
          >
            Ready to Calculate Your{' '}
            <span className="text-gold-light">Gold Value?</span>
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[#d4deee]">
            Enter your gold weight and purity to estimate the value of your gold using
            our easy-to-use calculator.
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href="/gold-calculator/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold px-7 py-3 text-sm font-bold text-navy-deep transition-colors hover:bg-gold-hover"
            >
              Calculate Gold Value <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
