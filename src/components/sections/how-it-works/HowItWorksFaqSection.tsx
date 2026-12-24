import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

export const howItWorksFaqs = [
  {
    question: 'Does changing the weight unit automatically convert my entered weight?',
    answer:
      'Yes. The figure is converted so it still represents the same amount of gold. For example, 10 g becomes about 0.3215 troy ounces.',
  },
  {
    question: 'What is the difference between Buy Gold and Sell Gold modes?',
    answer:
      'Buy Gold adds making charges, extra fees and sales tax to the melt value. Sell Gold subtracts the dealer deduction and fees to estimate your payout.',
  },
  {
    question: 'Are making charges and taxes included in the melt value?',
    answer:
      'No. Under the gold value calculation formula, melt value is pure gold weight multiplied by the 24K price per gram. Other costs appear separately.',
  },
  {
    question: 'What happens if the live gold API is temporarily unavailable?',
    answer:
      'The calculator falls back to a reference or earlier quote and labels its status. Check the label and timestamp, or enter your own spot price.',
  },
  {
    question: 'Can I enter my own dealer spot price?',
    answer:
      'Yes. Enter the dealer’s 24K price per troy ounce, and your calculator results will be labeled Custom Price. Deductions and fees still need to be entered separately.',
  },
] as const

export default function HowItWorksFaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="hiw-faq-title"
      className=" scroll-mt-24 bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        <SectionIntro
          id="hiw-faq-title"
          label="Frequently asked questions"
          title="Methodology & Calculator FAQs"
        >
          Clear answers about how our gold calculator works, including formulas, Buy and
          Sell modes, live quotes and karat purity.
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
