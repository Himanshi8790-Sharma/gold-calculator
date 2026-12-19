import { faqs } from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

export default function FaqSection() {
  return (
    <section id="faq" className={`${containerClass} scroll-mt-24 py-14 sm:py-17`}>
      <SectionIntro
        label="Frequently asked questions"
        title="Gold Calculator FAQs"
      >
        Answers to common questions about gold purity, weight, and pricing.
      </SectionIntro>
      <div className="mx-auto grid max-w-3xl gap-2.5">
        {faqs.map(({ question, answer }) => (
          <details key={question} className="group rounded-xl border border-line bg-white">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 text-sm font-bold text-navy sm:px-5">
              {question}
              <Icon
                name="plus"
                className="size-[18px] text-[#805c17] group-open:rotate-45"
              />
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-muted sm:px-5">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}
