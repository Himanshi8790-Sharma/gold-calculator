import Link from 'next/link'
import { containerClass, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

export default function HowItWorksHeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-navy-deep text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 -z-10 size-96 rounded-full bg-gold/12 blur-3xl"
      />
      <div className={`${containerClass} grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12`}>
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-[#b9c6df]">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-gold-light hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-white">How It Works</li>
            </ol>
          </nav>

          <p className={`${kickerClass} !text-gold-light`}>Calculation methodology</p>
          <h1 className="mt-2 text-[clamp(2.1rem,4.2vw,3.35rem)] leading-[1.06] font-extrabold tracking-[-0.04em]">
            How Our Gold{' '}
            <span className="text-gold-light">Calculator Works</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#d4deee]">
            See what goes into every Buy Gold and Sell Gold result. We start with your
            item&apos;s weight and karat, apply the current spot rate, then account for
            any fees and taxes, so you can follow the math from start to finish.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/gold-calculator/"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-navy-deep transition-colors hover:bg-gold-hover"
            >
              <Icon name="calculator" className="size-4" />
              Calculate Gold Value
              <Icon name="arrow" className="size-4" />
            </Link>
            <Link
              href="/gold-price-guide/"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-navy-border bg-navy-surface px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-gold/60 hover:text-gold-light"
            >
              View Gold Price Guide
            </Link>
          </div>
        </div>

        <figure className="overflow-hidden rounded-2xl border border-navy-border bg-navy-panel shadow-[0_18px_46px_rgba(0,0,0,0.28)]">
          <img
            src="/gold-jewelry-scale.jpg"
            width={1344}
            height={756}
            alt="Gold jewelry, coins, and bullion bars resting next to a precision digital scale"
            fetchPriority="high"
            decoding="async"
            className="aspect-video w-full object-cover object-center"
          />
        </figure>
      </div>
    </section>
  )
}
