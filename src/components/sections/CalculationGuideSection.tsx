import Link from 'next/link'
import { workedExampleRows } from '@/lib/gold'
import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

export default function CalculationGuideSection() {
  return (
    <section id="gold-guide" className="scroll-mt-5 bg-[#14234a] py-14 text-white sm:py-16">
      <div className={`${containerClass} grid items-center gap-6 md:grid-cols-2 md:gap-12`}>
        <div>
          <p className={`${kickerClass} !text-[#efca75]`}>A worked example</p>
          <h2 className={`mt-2 ${h2Class} !text-white`}>Gold Calculation Guide</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#d4deee]">
            Say you have a 10-gram, 18K ring. At an illustrative 24K spot rate of $100 per
            gram, its pure gold content is 7.5 grams. Making charges and tax affect the
            purchase price, not the amount of gold in the ring.
          </p>
          <Link
            href="/gold-calculator/"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded text-sm font-bold text-[#efca75] hover:underline"
          >
            Try your own calculation <Icon name="arrow" className="size-4" />
          </Link>
        </div>

        <div className="rounded-xl border border-[#415175] bg-[#1d2c52] p-5 sm:p-6">
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <Icon name="book" className="size-5 text-[#efca75]" /> Example: 10 g of 18K gold
          </h3>
          <dl className="mt-3 text-sm">
            {workedExampleRows.map(({ label, amount, highlight }) => (
              <div
                key={label}
                className={`flex justify-between gap-4 py-2 ${
                  highlight
                    ? 'mt-2 border-t border-[#526082] pt-3 font-bold text-[#efca75]'
                    : 'text-[#dce5f6]'
                }`}
              >
                <dt>{label}</dt>
                <dd className="font-semibold">{amount}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
