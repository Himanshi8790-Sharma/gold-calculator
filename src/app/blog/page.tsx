import type { Metadata } from 'next'
import Link from 'next/link'
import PageHeader from '@/components/common/PageHeader'
import { containerClass } from '@/lib/styles'

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Gold valuation insights and practical guides from GoldsCalculator.us.com.',
  alternates: { canonical: 'https://goldscalculator.us.com/blog' },
}

export default function BlogPage() {
  return (
    <>
      <PageHeader
        label="Insights & updates"
        title="Blog"
        description="Practical insights to help you understand gold prices and make informed decisions about your gold."
      />
      <section className={`${containerClass} py-12 sm:py-16`}>
        <h2 className="text-2xl font-bold tracking-tight text-navy">
          New articles are coming soon
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#4b5563]">
          In the meantime, explore our existing resources on gold pricing and
          valuation.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <Link
            href="/gold-price-guide"
            className="font-semibold text-[#805c17] underline underline-offset-4 hover:text-navy"
          >
            Gold Price Guide
          </Link>
          <Link
            href="/how-it-works"
            className="font-semibold text-[#805c17] underline underline-offset-4 hover:text-navy"
          >
            How It Works
          </Link>
        </div>
      </section>
    </>
  )
}
