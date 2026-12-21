import Link from 'next/link'
import { exampleDetailsRows } from '@/lib/gold'
import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

const mathSteps = [
  { label: 'Step 1', text: 'Find purity fraction: 18K ÷ 24 = 0.75 (75% pure gold)' },
  { label: 'Step 2', text: 'Find pure gold weight: 10 g × 0.75 = 7.5 g' },
  { label: 'Step 3', text: 'Multiply by 24K rate: 7.5 g × $100/g = $750 base gold value' },
] as const

export default function CalculationExampleSection() {
  return (
    <section
      id="gold-guide"
      aria-labelledby="calculation-example-title"
      className="scroll-mt-24 bg-navy-panel py-14 text-white sm:py-18"
    >
      <div className={`${containerClass} grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12`}>
        <div className="min-w-0">
          <p className={`${kickerClass} !text-gold-light`}>Gold calculation example</p>
          <h2 id="calculation-example-title" className={`mt-2 ${h2Class} !text-white`}>
            Gold Value Calculation Example
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#d4deee]">
            Example: <strong className="font-semibold text-white">10 grams of 18K gold</strong>{' '}
            at an illustrative rate of{' '}
            <strong className="font-semibold text-white">$100 per gram</strong> for 24K gold.
          </p>

          <ol className="mt-6 grid gap-3">
            {mathSteps.map(({ label, text }) => (
              <li
                key={label}
                className="flex items-start gap-3 rounded-xl border border-navy-border bg-navy-surface/85 px-4 py-3 text-sm leading-relaxed text-[#dce5f6]"
              >
                <span className="mt-0.5 shrink-0 rounded-md bg-gold/18 px-2 py-0.5 text-xs font-bold text-gold-light">
                  {label}
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ol>

          <p className="mt-4 text-sm leading-relaxed text-[#b9c6df]">
            Optional making charges and tax are added after calculating the base gold
            value to estimate a final purchase total.
          </p>

          <Link
            href="#calculator"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-navy-deep transition-colors hover:bg-gold-hover"
          >
            Try your own calculation <Icon name="arrow" className="size-4" />
          </Link>
        </div>

        <div className="min-w-0 overflow-hidden rounded-2xl border border-navy-border bg-navy-surface shadow-[0_16px_40px_rgba(11,21,49,0.28)]">
          <div className="flex items-center justify-between gap-3 border-b border-navy-border bg-navy-deep/70 px-5 py-4 sm:px-6">
            <h3 className="flex items-center gap-2.5 font-bold text-white">
              <span className="grid size-8 place-items-center rounded-lg bg-gold/15 text-gold-light">
                <Icon name="book" className="size-4" />
              </span>
              Illustrative Breakdown
            </h3>
            <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-xs font-semibold text-gold-light">
              10 g · 18K
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-navy-border bg-navy-deep/35 text-xs tracking-[0.08em] text-[#b9c6df] uppercase">
                  <th className="px-5 py-3 font-bold sm:px-6">Details</th>
                  <th className="px-5 py-3 text-right font-bold sm:px-6">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-border/80 tabular-nums">
                {exampleDetailsRows.map(({ detail, value, highlight }) => (
                  <tr
                    key={detail}
                    className={
                      highlight
                        ? 'bg-gold/12 text-gold-light'
                        : 'text-[#e2e8f4]'
                    }
                  >
                    <td
                      className={`px-5 py-4 sm:px-6 ${
                        highlight ? 'font-bold text-white' : 'font-medium'
                      }`}
                    >
                      {detail}
                    </td>
                    <td
                      className={`px-5 py-4 text-right sm:px-6 ${
                        highlight
                          ? 'text-xl font-extrabold tracking-tight text-gold-light'
                          : 'font-bold text-white'
                      }`}
                    >
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
