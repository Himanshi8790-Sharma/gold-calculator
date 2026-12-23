import Link from 'next/link'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import PageHeader from '@/components/common/PageHeader'

interface PolicySection {
  readonly heading: string
  readonly body: string
}

interface PolicyPageContentProps {
  title: string
  description: string
  sections: readonly PolicySection[]
  activePath?: '/privacy-policy' | '/terms-conditions' | '/disclaimer'
  lastUpdated?: string
}

export default function PolicyPageView({
  title,
  description,
  sections,
  lastUpdated = 'December 2026',
}: PolicyPageContentProps) {
  return (
    <>
      <PageHeader label="Legal & Policies" title={title} description={description} />

      <section className={`${containerClass} py-12 sm:py-16`}>
        <div className="mx-auto max-w-3xl rounded-2xl border border-line bg-white p-6 shadow-[0_6px_24px_rgba(23,37,84,0.05)] sm:p-10">
          <p className="mb-6 text-xs font-semibold text-muted">
            Last updated: {lastUpdated}
          </p>

          <div className="divide-y divide-line">
            {sections.map(({ heading, body }, idx) => (
              <article key={heading} className={idx === 0 ? 'pb-6' : 'py-6'}>
                <h2 className="text-xl font-bold tracking-tight text-navy">
                  {heading}
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{body}</p>
              </article>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-sm">
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-1.5 font-bold text-gold-dark hover:underline"
            >
              Back to Gold Calculator <Icon name="arrow" className="size-4" />
            </Link>
            <Link
              href="/contact-us"
              className="inline-flex min-h-10 items-center font-semibold text-navy hover:text-gold-dark hover:underline"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
