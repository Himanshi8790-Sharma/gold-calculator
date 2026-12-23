import PriceGuideCtaSection from '@/components/sections/price-guide/PriceGuideCtaSection'
import PriceGuideExampleSection from '@/components/sections/price-guide/PriceGuideExampleSection'
import PriceGuideFaqSection from '@/components/sections/price-guide/PriceGuideFaqSection'
import PriceGuideHeroSection from '@/components/sections/price-guide/PriceGuideHeroSection'
import PriceGuideMethodologySection from '@/components/sections/price-guide/PriceGuideMethodologySection'
import PriceGuidePerGramFormulaSection from '@/components/sections/price-guide/PriceGuidePerGramFormulaSection'
import PriceGuidePurityComparisonSection from '@/components/sections/price-guide/PriceGuidePurityComparisonSection'
import PriceGuideRateTodaySection from '@/components/sections/price-guide/PriceGuideRateTodaySection'
import PriceGuideSpotVsRetailSection from '@/components/sections/price-guide/PriceGuideSpotVsRetailSection'
import PriceGuideTrackerSection from '@/components/sections/price-guide/PriceGuideTrackerSection'
import PriceGuideUsFactorsSection from '@/components/sections/price-guide/PriceGuideUsFactorsSection'
import PriceGuideUsPuritySection from '@/components/sections/price-guide/PriceGuideUsPuritySection'

export default function GoldPriceGuidePageView() {
  return (
    <>
      {/* Fold 1: Hero & Currency Switcher */}
      <PriceGuideHeroSection />

      {/* Fold 2: Live Spot Price Tracker Dashboard */}
      <PriceGuideTrackerSection />

      {/* Fold 3: Gold Rate Today */}
      <PriceGuideRateTodaySection />

      {/* Fold 4: How to Calculate Gold Price Per Gram */}
      <PriceGuidePerGramFormulaSection />

      {/* Fold 5: Gold Price by Purity Comparison & Table */}
      <PriceGuidePurityComparisonSection />

      {/* Fold 6: Understanding Gold Spot Price vs. Retail Price */}
      <PriceGuideSpotVsRetailSection />

      {/* Fold 7: Gold Price Calculation Methodology */}
      <PriceGuideMethodologySection />

      {/* Fold 8: Live Worked Gold Price Example */}
      <PriceGuideExampleSection />

      {/* Fold 9: Factors That Affect Gold Prices in the United States */}
      <PriceGuideUsFactorsSection />

      {/* Fold 10: Gold Purity Guide for US Buyers */}
      <PriceGuideUsPuritySection />

      {/* Fold 11: Gold Price Guide FAQs */}
      <PriceGuideFaqSection />

      {/* Fold 12: CTA with Gold Accent Strips */}
      <PriceGuideCtaSection />
    </>
  )
}
// import PageHeader from '@/components/common/PageHeader'
// import CalculationGuideSection from '@/components/sections/CalculationGuideSection'
// import PriceGuidePageClient from '@/components/sections/PriceGuidePageClient'

// export default function GoldPriceGuidePageView() {
//   return (
//     <>
//       <PageHeader
//         label="Market snapshot"
//         title="Gold Price Guide"
//         description="Compare live gold spot prices across purities and weight units in USD, EUR, GBP, CAD, AUD, and INR."
//       />
//       <PriceGuidePageClient />
//       <CalculationGuideSection />
//     </>
//   )
// }

