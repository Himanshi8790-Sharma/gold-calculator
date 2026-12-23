import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const howItWorksFaqs = [
  {
    question: 'Does changing the weight unit automatically convert my entered weight?',
    answer:
      'Yes. Switching between grams, troy ounces, kilograms, and pennyweight (DWT) converts your entered numeric weight into the equivalent amount in the newly selected unit.',
  },
  {
    question: 'What is the difference between Buy Gold and Sell Gold mode?',
    answer:
      'Buy Gold adds optional making charges, additional fees, and sales tax to melt value to estimate a purchase price. Sell Gold subtracts dealer deductions (% or fixed amount) and additional fees from melt value to estimate a payout.',
  },
  {
    question: 'Are making charges and taxes included in the melt value?',
    answer:
      'Never. Melt value reflects only the raw pure gold content multiplied by the 24K spot price per gram. Fees, deductions, and taxes are always shown separately.',
  },
  {
    question: 'What happens if the live gold API is temporarily unavailable?',
    answer:
      'The calculator retains the last fetched quote (labeled Stale Price) or uses a built-in fallback quote (labeled Reference Quote) — it never labels a fallback or custom price as a Live Price.',
  },
  {
    question: 'Can I enter my own dealer spot price?',
    answer:
      'Yes. Click "+ Custom spot price" inside the 24K Spot Price panel to override the live API rate with any positive price per troy ounce in your selected currency.',
  },
] as const

export default function HowItWorksFaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="hiw-faq-title"
    
       className={`${containerClass} scroll-mt-24 py-14 sm:py-18`}
    >
      <div className={containerClass}>
        <SectionIntro
          id="hiw-faq-title"
          label="Frequently asked questions"
          title="Methodology & Calculator FAQs"
        >
          Clear answers about formulas, Buy/Sell modes, live quotes, and purity scaling.
        </SectionIntro>

        <div className="mx-auto grid max-w-3xl gap-2.5">
          {howItWorksFaqs.map(({ question, answer }) => (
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
