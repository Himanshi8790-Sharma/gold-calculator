import type { Metadata } from 'next'
import Link from 'next/link'
import Icon from '@/components/common/Icon'
import { SITE_NAME } from '@/lib/seo'
import { containerClass } from '@/lib/styles'

export const metadata: Metadata = {
  title: `Page Not Found | ${SITE_NAME}`,
  description:
    'The page you are looking for could not be found. Return to the Gold Calculator or browse our live price guide and articles.',
  robots: {
    index: false,
    follow: true,
  },
}

const quickLinks = [
  { label: 'Gold Calculator (Home)', href: '/' },
  { label: 'Gold Price Guide', href: '/gold-price-guide/' },
  { label: 'How It Works', href: '/how-it-works/' },
  { label: 'Blog & Guides', href: '/blog/' },
  { label: 'FAQs', href: '/faq/' },
  { label: 'Contact Us', href: '/contact-us/' },
] as const

export default function NotFound() {
  return (
    <section className="bg-cream py-16 sm:py-24">
      <div className={`${containerClass} text-center`}>
        <span className="inline-flex items-center gap-2 rounded-full border border-gold-border bg-gold-soft px-3.5 py-1.5 text-xs font-bold tracking-[0.12em] text-gold-dark uppercase">
          <Icon name="info" className="size-4" /> Error 404
        </span>

        <h1 className="mx-auto mt-5 max-w-2xl text-[clamp(2rem,4.4vw,3.35rem)] leading-[1.08] font-extrabold tracking-[-0.04em] text-navy">
          Page Not Found
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted">
          The page you requested may have moved or no longer exists. Use the links below
          to jump back to our live gold calculator and pricing guides.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-5 text-sm font-bold text-white transition-colors hover:bg-navy-panel"
          >
            <Icon name="calculator" className="size-4 text-gold" />
            Open Gold Calculator
          </Link>
          <Link
            href="/gold-price-guide/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-gold-border bg-white px-5 text-sm font-bold text-navy transition-colors hover:border-gold hover:text-gold-dark"
          >
            View Gold Price Guide
            <Icon name="arrow" className="size-4" />
          </Link>
        </div>

        <nav
          aria-label="Helpful links"
          className="mx-auto mt-10 max-w-2xl rounded-2xl border border-line bg-white p-6 text-left shadow-[0_6px_24px_rgba(23,37,84,0.05)]"
        >
          <h2 className="text-xs font-bold tracking-[0.12em] text-gold-dark uppercase">
            Popular Pages
          </h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {quickLinks.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex min-h-10 items-center justify-between rounded-lg border border-line/70 px-3.5 text-sm font-semibold text-navy transition-colors hover:border-gold hover:bg-cream/60 hover:text-gold-dark"
                >
                  <span>{label}</span>
                  <Icon name="arrow" className="size-3.5 text-gold-dark" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}
