import CalculationExampleSection from '@/components/sections/CalculationExampleSection'
import FaqSection from '@/components/sections/FaqSection'
import FinalCtaSection from '@/components/sections/FinalCtaSection'
import GoldCalculatorWorkspace from '@/components/sections/GoldCalculatorWorkspace'
import GoldPurityGuideSection from '@/components/sections/GoldPurityGuideSection'
import GoldRateTodaySection from '@/components/sections/GoldRateTodaySection'
import GoldUseCasesSection from '@/components/sections/GoldUseCasesSection'
import GoldValueFactorsSection from '@/components/sections/GoldValueFactorsSection'
import HeroSection from '@/components/sections/HeroSection'
import HomeGuidesCarouselSection from '@/components/sections/HomeGuidesCarouselSection'
import HowCalculatorWorksSection from '@/components/sections/HowCalculatorWorksSection'
import WhyChooseSection from '@/components/sections/WhyChooseSection'
import { getPublishedBlogPosts } from '@/lib/blogDb'
import { homeFaqs } from '@/lib/gold'

export default async function HomePageView() {
  const posts = await getPublishedBlogPosts()

  return (
    <>
      {/* Fold 1: Hero + Gold Calculator (untouched existing calculator & UI) */}
      <HeroSection />
      <GoldCalculatorWorkspace overlapHero showPriceGuide={false} homepageCopy />

      {/* Fold 2: Gold Rate Today */}
      <GoldRateTodaySection homepageCopy />

      {/* Fold 3: How Gold Calculator Works */}
      <HowCalculatorWorksSection />

      {/* Fold 4: Gold Purity Guide */}
      <GoldPurityGuideSection />

      {/* Fold 5: Gold Value Calculation Example */}
      <CalculationExampleSection />

      {/* Fold 6: Why Choose Our Gold Calculator? */}
      <WhyChooseSection />

      {/* Fold 7: What Determines the Value of Gold? */}
      <GoldValueFactorsSection />

      {/* Fold 8: Gold Calculator Use Cases */}
      <GoldUseCasesSection />

      {/* Latest Blog Guides Carousel */}
      <HomeGuidesCarouselSection posts={posts} />

      {/* Fold 9: FAQs */}
      <div className="border-t border-line bg-white">
        <FaqSection
          items={homeFaqs}
          title="Gold Calculator FAQs"
          description="Answers to common questions about gold purity, weight and pricing."
        />
      </div>

      {/* Fold 10: Final CTA */}
      <div className="bg-cream pt-10">
        <FinalCtaSection />
      </div>
    </>
  )
}
