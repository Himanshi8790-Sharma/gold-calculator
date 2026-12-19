import PageHeader from '@/components/common/PageHeader'
import CalculationGuideSection from '@/components/sections/CalculationGuideSection'
import FaqSection from '@/components/sections/FaqSection'
import HowItWorksSection from '@/components/sections/HowItWorksSection'

export default function HowItWorksPageView() {
  return (
    <>
      <PageHeader
        label="Methodology"
        title="How It Works"
        description="Understand the exact formula behind every gold estimate, from weighing your item to adding optional making charges and tax."
      />
      <HowItWorksSection />
      <CalculationGuideSection />
      <FaqSection />
    </>
  )
}
