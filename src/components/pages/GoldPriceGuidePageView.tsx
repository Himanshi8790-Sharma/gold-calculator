import PageHeader from '@/components/common/PageHeader'
import CalculationGuideSection from '@/components/sections/CalculationGuideSection'
import PriceGuidePageClient from '@/components/sections/PriceGuidePageClient'

export default function GoldPriceGuidePageView() {
  return (
    <>
      <PageHeader
        label="Market snapshot"
        title="Gold Price Guide"
        description="Compare live gold spot prices across purities and weight units in USD, EUR, GBP, CAD, AUD, and INR."
      />
      <PriceGuidePageClient />
      <CalculationGuideSection />
    </>
  )
}
