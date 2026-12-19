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
}

export default function PolicyPageView({
  title,
  description,
  sections,
}: PolicyPageContentProps) {
  return (
    <>
      <PageHeader label="Legal & Policies" title={title} description={description} />
      <section className={`${containerClass} py-12 sm:py-16`}>
        <div className="mx-auto grid max-w-3xl gap-6 rounded-2xl border border-line bg-white p-6 shadow-[0_4px_16px_#17255408] sm:p-8">
          {sections.map(({ heading, body }) => (
            <article key={heading}>
              <h2 className="text-xl font-bold text-navy">{heading}</h2>
              <p className="mt-2 leading-relaxed text-muted">{body}</p>
            </article>
          ))}
          <div className="border-t border-line pt-5">
            <Link
              href="/gold-calculator"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-[#805c17] hover:underline"
            >
              Back to Gold Calculator <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
