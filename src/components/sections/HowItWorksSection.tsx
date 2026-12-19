import { methodologySteps } from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-5 border-y border-line bg-white py-14 sm:py-17"
    >
      <div className={containerClass}>
        <SectionIntro label="The methodology" title="How the Gold Calculator Works">
          Four steps take you from a gold item on the scale to an itemized estimate.
        </SectionIntro>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {methodologySteps.map(({ icon, title, description }, index) => (
            <article key={title} className="rounded-xl border border-line p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-[#f8efda] text-[#805c17]">
                  <Icon name={icon} />
                </span>
                <span className="text-sm font-bold text-[#805c17]">0{index + 1}</span>
              </div>
              <h3 className="mt-4 font-bold text-navy">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </article>
          ))}
        </div>
        <div className="mt-5 rounded-xl bg-cream px-5 py-4 text-center text-sm leading-relaxed text-navy">
          <strong>Base gold value</strong> = Weight in grams × (Karat ÷ 24) × 24K spot
          price per gram
        </div>
      </div>
    </section>
  )
}
