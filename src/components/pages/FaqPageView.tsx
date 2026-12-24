import PageCtaSection from "@/components/common/PageCtaSection";
import FaqHeroSection from "@/components/sections/FaqHeroSection";
import FaqSection from "@/components/sections/FaqSection";
import { faqPageItems } from "@/lib/gold";

export default function FaqPageView() {
  return (
    <>
      {/* Fold 1: Split Hero */}
      <FaqHeroSection />

      {/* Fold 2: FAQs */}
      <div className="border-b border-line bg-white">
        <FaqSection
          items={faqPageItems}
          title="Gold Calculator FAQs"
          description="Quick answers to the most common questions about using GoldCalculator.us.com."
        />
      </div>

      {/* Fold 3: CTA */}
      <PageCtaSection
        badge="Still have questions?"
        badgeIcon="info"
        title="Estimate Your Gold or"
        highlight="Reach Out"
        description="Try our free gold calculator now or contact us directly if you need help with anything."
        primaryLabel="Calculate Gold Value"
        primaryHref="/gold-calculator/"
        secondaryLabel="Contact Us"
        secondaryHref="/contact-us/"
      />
    </>
  );
}
