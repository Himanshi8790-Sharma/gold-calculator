import { formatMoney, type CalculatorInputs } from '@/lib/gold'
import Icon from '@/components/common/Icon'

interface EstimateCardProps {
  submitted: CalculatorInputs
  base: number
  making: number
  tax: number
  total: number
  dirty: boolean
  announcement: string
}

export default function EstimateCard({
  submitted,
  base,
  making,
  tax,
  total,
  dirty,
  announcement,
}: EstimateCardProps) {
  const breakdownRows = [
    { label: 'Base gold value', value: base },
    { label: 'Making charges', value: making },
    { label: `Tax (${Number(submitted.tax)}%)`, value: tax },
  ]

  return (
    <section
      aria-labelledby="estimate-title"
      aria-live="polite"
      className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#24365d] bg-[#14234a] p-5 text-white shadow-[0_8px_28px_#17255426] sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 -right-24 -z-10 size-[360px] rounded-full border border-[#344365] shadow-[0_0_0_25px_#ffffff06,0_0_0_52px_#ffffff05,0_0_0_78px_#ffffff04]"
      />
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#75674a] bg-[#d4a843]/12 text-[#efca75]">
          <Icon name="trend" className="size-[22px]" />
        </span>
        <h2
          id="estimate-title"
          className="text-[23px] leading-tight font-bold tracking-[-.04em]"
        >
          Your Gold Estimate
        </h2>
      </div>

      <div className="mt-5 rounded-xl border border-[#3b4a6c] bg-[#1d2c52]/92 px-4 py-4 sm:px-5">
        <p className="text-sm font-semibold text-[#e0e7f5]">Estimated Gold Value</p>
        <p className="mt-1 font-bold tracking-[-.06em] break-all text-[#efca75] tabular-nums text-[clamp(2rem,3.4vw,3.35rem)] leading-tight">
          {formatMoney(base, submitted.currency)}{' '}
          <span className="text-sm font-semibold tracking-normal text-[#e0e7f5]">
            {submitted.currency}
          </span>
        </p>
        <p className="mt-1 text-sm break-words text-[#ced8ec]">
          {submitted.weight} {submitted.unit} of {submitted.karat}K gold
        </p>
      </div>

      <dl className="mt-4 grid gap-0 text-sm tabular-nums">
        {breakdownRows.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-3 py-2">
            <dt className="text-[#d4ddf0]">{label}</dt>
            <dd className="text-right font-semibold break-all">
              {formatMoney(value, submitted.currency)}
            </dd>
          </div>
        ))}
        <div className="mt-2 flex items-start justify-between gap-3 border-t border-[#435172] pt-3 font-bold">
          <dt className="shrink-0">Final total</dt>
          <dd className="text-right text-[21px] tracking-[-.03em] break-all text-[#efca75]">
            {formatMoney(total, submitted.currency)}
          </dd>
        </div>
      </dl>

      <div className="mt-auto pt-4">
        <div className="flex items-start gap-2 rounded-lg border border-[#3b4a6c] bg-[#1d2c52] px-3 py-2.5 text-sm leading-snug text-[#dce5f6]">
          <Icon name="info" className="mt-0.5 size-4 text-[#efca75]" />
          <span>
            {dirty
              ? 'Inputs changed. Select Calculate Gold Value to update this estimate.'
              : 'Estimates are for guidance only. Actual dealer prices may vary.'}
          </span>
        </div>
      </div>

      <span className="sr-only">{announcement}</span>
    </section>
  )
}
