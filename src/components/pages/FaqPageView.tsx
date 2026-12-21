import PageHeader from '@/components/common/PageHeader'
import FaqSection from '@/components/sections/FaqSection'
import { faqPageItems } from '@/lib/gold'

export default function FaqPageView() {
  return (
    <>
      <PageHeader
        label="Help & information"
        title="Frequently Asked Questions"
        description="Find answers about gold purity, price estimates, weight units, live rates, and using the Gold Calculator."
      />
      <FaqSection
        items={faqPageItems}
        title="Gold Calculator FAQs"
        description="Explore answers about calculations, gold rates, and your privacy."
      />
    </>
  )
}
