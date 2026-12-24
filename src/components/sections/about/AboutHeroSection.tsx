import Link from 'next/link'
import { containerClass, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

export default function AboutHeroSection() {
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
              <li className="font-medium text-white">About Us</li>
            </ol>
          </nav>

          <p className={`${kickerClass} !text-gold-light`}>ABOUT US</p>
          <h1 className="mt-2 text-[clamp(2.05rem,4vw,3.2rem)] leading-[1.08] font-extrabold tracking-[-0.04em]">
            Gold Calculator About Us
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#d4deee]">
            Gold calculator for US users who want a clear idea of what their gold is worth.
            Enter the weight and karat to see an estimated metal value, whether you're
            reviewing a family heirloom, a coin, or a bar.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/12 px-4 py-1.5 text-xs font-bold tracking-[0.06em] text-gold-light uppercase">
            <Icon name="shield" className="size-4" />
            FREE GOLD CALCULATOR ONLINE · NO SIGN-UP NEEDED
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/gold-calculator/"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-navy-deep transition-colors hover:bg-gold-hover"
            >
              <Icon name="calculator" className="size-4" />
              Try the Gold Calculator
              <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        </div>

        <figure className="overflow-hidden rounded-2xl border border-navy-border bg-navy-panel shadow-[0_18px_46px_rgba(0,0,0,0.28)]">
          <img
            src="/gold-bullion.webp"
            width={1200}
            height={800}
            alt="Stacked fine gold bullion bars representing transparent market valuation"
            fetchPriority="high"
            decoding="async"
            className="aspect-video w-full object-cover object-center"
          />
        </figure>
      </div>
    </section>
  )
}
