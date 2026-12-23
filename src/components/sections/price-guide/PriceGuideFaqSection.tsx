import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const priceGuideFaqs = [
  {
    question: 'Why are gold spot prices quoted per troy ounce instead of a regular ounce?',
    answer:
      'Precious metals globally trade in troy ounces (31.1034768 grams), which are heavier than regular avoirdupois ounces (28.3495 grams). Always divide the spot price per troy ounce by 31.1034768 to calculate the 24K price per gram.',
  },
  {
    question: 'How often does the Gold Price Guide update?',
    answer:
      'The page checks Gold API for a fresh USD/oz t spot quote every 60 seconds and shows the provider timestamp. Currency conversions use Frankfurter daily reference FX rates. You can also click Refresh anytime.',
  },
  {
    question: 'Why is a jeweler’s price higher than the spot rates shown here?',
    answer:
      'Spot rates represent wholesale unfabricated gold metal. Retail prices add labor/making charges, dealer premiums, store overhead, hallmarking, and any applicable state or local sales tax.',
  },
  {
    question: 'Why is 22K priced lower per gram than 24K?',
    answer:
      '22K gold contains 22 parts pure gold out of 24 (91.67%), with the remainder consisting of stronger alloy metals like silver and copper. The per-gram rate scales proportionally from the 24K spot rate.',
  },
  {
    question: 'Does the guide show US sales tax?',
    answer:
      'No universal US sales tax is added to spot rates because US tax rules vary by state, locality, and product type — bullion is exempt in many states while jewelry is commonly taxed. Use our calculator to enter a manual tax rate.',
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
