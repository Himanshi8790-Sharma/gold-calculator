// import HowItWorksCtaSection from '@/components/sections/how-it-works/HowItWorksCtaSection'
// import HowItWorksDataSourcesSection from '@/components/sections/how-it-works/HowItWorksDataSourcesSection'
// import HowItWorksExampleSection from '@/components/sections/how-it-works/HowItWorksExampleSection'
// import HowItWorksFactorsSection from '@/components/sections/how-it-works/HowItWorksFactorsSection'
// import HowItWorksFaqSection from '@/components/sections/how-it-works/HowItWorksFaqSection'
// import HowItWorksFormulaSection from '@/components/sections/how-it-works/HowItWorksFormulaSection'
// import HowItWorksFourStepsSection from '@/components/sections/how-it-works/HowItWorksFourStepsSection'
// import HowItWorksHeroSection from '@/components/sections/how-it-works/HowItWorksHeroSection'
// import HowItWorksNotesSection from '@/components/sections/how-it-works/HowItWorksNotesSection'
// import HowItWorksResultsGuideSection from '@/components/sections/how-it-works/HowItWorksResultsGuideSection'

// export default function HowItWorksPageView() {
//   return (
//     <>
//       {/* Fold 1: Hero */}
//       <HowItWorksHeroSection />

//       {/* Fold 2: Four Steps to Calculate Gold Value */}
//       <HowItWorksFourStepsSection />

//       {/* Fold 3: Gold Value Calculation Formula (Three Pillars + Equations) */}
//       <HowItWorksFormulaSection />

//       {/* Fold 4: Gold Calculation Example (Buy & Sell Live Example) */}
//       <HowItWorksExampleSection />

//       {/* Fold 5: Understanding the Gold Calculator Results */}
//       <HowItWorksResultsGuideSection />

//       {/* Fold 6: Factors That Affect Gold Value */}
//       <HowItWorksFactorsSection />

//       {/* Fold 7: Gold Spot Price and Data Sources */}
//       <HowItWorksDataSourcesSection />

//       {/* Fold 8: Important Things to Know About Gold Estimates */}
//       <HowItWorksNotesSection />

//       {/* Fold 9: FAQs */}
//       <HowItWorksFaqSection />

//       {/* Fold 10: Final CTA */}
//       <HowItWorksCtaSection />
//     </>
//   )
// }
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