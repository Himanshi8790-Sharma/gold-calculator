import PageHeader from '@/components/common/PageHeader'
import CalculationGuideSection from '@/components/sections/CalculationGuideSection'
import GoldCalculatorWorkspace from '@/components/sections/GoldCalculatorWorkspace'

export default function GoldCalculatorPageView() {
  return (
    <>
      <PageHeader
        label="Free online tool"
        title="Gold Calculator"
        description="Enter your gold weight, unit, karat purity, making charges, and tax to get an itemized value estimate using the live market spot rate."
      />
      <GoldCalculatorWorkspace showPriceGuide />
      <CalculationGuideSection />
    </>
  )
}
