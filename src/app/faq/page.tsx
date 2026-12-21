import type { Metadata } from 'next'
import FaqPageView from '@/components/pages/FaqPageView'
import { faqPageItems } from '@/lib/gold'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Answers about gold purity, calculator estimates, weight units, making charges, live gold rates, accuracy, and privacy.',
  alternates: { canonical: 'https://goldscalculator.us.com/faq' },
}

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqPageItems.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
}

export default function FaqPage() {
  return (
    <>
      <FaqPageView />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </>
  )
}
