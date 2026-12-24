import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

export const priceGuideFaqs = [
  {
    question: 'Why are gold spot prices quoted per troy ounce instead of a regular ounce?',
    answer:
      'The troy ounce is the traditional standard for precious metals. It weighs about 31.10 grams, compared with 28.35 grams for a regular ounce. Divide the spot price by 31.1034768 to get the 24K gold price per gram.',
  },
  {
    question: 'How often does the Gold Price Guide update?',
    answer:
      'Spot quotes from Gold API are checked every minute. Exchange rates from Frankfurter are daily reference rates, so the gold price today per gram in other currencies reflects both. Check the timestamp for the latest update.',
  },
  {
    question: 'Why is a jeweler’s price higher than the spot rates shown here?',
    answer:
      'Spot rates cover only the metal. Jewelers also charge for craftsmanship, making charges, overhead and profit margin, and sales tax may apply.',
  },
  {
    question: 'Why is 22K priced lower per gram than 24K?',
    answer:
      '22K is 91.67% gold, with other metals making up the rest. So the 22K gold price per gram is 22/24 of the 24K rate. The same gold-price-by-karat method applies to 18K, 16K, 14K, and 12K.',
  },
  {
    question: 'Does the guide show US sales tax?',
    answer:
      'No. The listed rates exclude sales tax, which varies by state, locality and product type. Check with your seller for the rate that applies.',
  },
] as const

export default function PriceGuideFaqSection() {
  return (
    <section
      id="price-guide-faq"
      aria-labelledby="pg-faq-title"
      className="scroll-mt-24 border-t border-line bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        <SectionIntro
          id="pg-faq-title"
          label="Frequently asked questions"
          title="Gold Price Guide FAQs"
        >
          Common questions about spot prices, troy ounces, purities, and US pricing.
        </SectionIntro>

        <div className="mx-auto grid max-w-3xl gap-2.5">
          {priceGuideFaqs.map(({ question, answer }) => (
            <details
              key={question}
              className="group rounded-xl border border-line bg-cream/40 open:bg-white"
            >
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 text-sm font-bold text-navy sm:px-5">
                {question}
                <Icon
                  name="plus"
                  className="size-[18px] shrink-0 text-gold-dark transition-transform group-open:rotate-45"
                />
              </summary>
              <p className="px-4 pb-4 text-sm leading-relaxed text-muted sm:px-5">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
