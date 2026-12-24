import { goldPurityGuideRows } from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const visualLabels = ['14K', '18K', '22K', '24K'] as const

export default function GoldPurityGuideSection() {
  return (
    <section
      id="gold-purity-guide"
      aria-labelledby="purity-guide-title"
      className={`${containerClass} scroll-mt-24 py-14 sm:py-18`}
    >
      <SectionIntro
        id="purity-guide-title"
        label="Gold purity guide"
        title="Understand Gold Purity: 10K to 24K"
      >
        Compare common karat stamps to see how much pure gold each piece contains and why
        alloys are used in everyday jewelry.
      </SectionIntro>

      <div className="grid items-start gap-7 lg:grid-cols-[1.02fr_1.18fr] lg:gap-9">
        <div className="grid gap-4">
          <figure className="relative overflow-hidden rounded-2xl border border-navy-border bg-navy-deep shadow-[0_14px_34px_rgba(23,37,84,0.14)]">
            <img
              src="/gold-purity-rings.jpg"
              width={1344}
              height={756}
              alt="Four yellow gold rings arranged side by side showing progressive warmth from 14K to 24K gold"
              loading="lazy"
              decoding="async"
              className="aspect-video w-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/45 to-transparent pt-10 pb-3.5">
              <div className="grid grid-cols-4 px-3 text-center sm:px-6">
                {visualLabels.map((label) => (
                  <span
                    key={label}
                    className="text-xs font-bold tracking-[0.08em] text-gold-light sm:text-sm"
                  >
                    {label} Gold
                  </span>
                ))}
              </div>
            </div>
          </figure>

          <div className="grid gap-3 sm:grid-cols-2">
            <article className="rounded-2xl border border-gold-border bg-gold-tint p-5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-lg bg-gold-soft text-gold-dark">
                  <Icon name="gold" className="size-5" />
                </span>
                <h3 className="font-bold text-navy">Pure Gold (24K)</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                24K gold is about 99.9% pure. It has a rich yellow colour and the highest
                value per gram, but it&apos;s soft and scratches easily, so it&apos;s commonly
                used for bars and coins. Use our 24K gold calculator to estimate its value.
              </p>
            </article>

            <article className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-lg bg-navy/8 text-navy">
                  <Icon name="layers" className="size-5" />
                </span>
                <h3 className="font-bold text-navy">Gold Alloys (10K–22K)</h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                Gold alloys are blended with metals such as copper, silver or zinc for added
                strength. Lower karats contain less gold but usually wear better. Choose 10K,
                14K or 18K in our gold calculator to see how purity affects value.
              </p>
            </article>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_28px_rgba(23,37,84,0.06)]">
          <div className="border-b border-line bg-navy-panel px-5 py-4 text-white sm:px-6">
            <h3 className="font-bold tracking-tight">Karat Purity Comparison Table</h3>
            <p className="mt-0.5 text-xs text-[#d4deee]">
              Pure gold share out of 24 parts and common jewelry uses
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-cream text-xs tracking-[0.06em] text-muted uppercase">
                  <th className="px-5 py-3.5 font-bold sm:px-6">Gold Type</th>
                  <th className="px-5 py-3.5 font-bold sm:px-6">Purity &amp; Parts</th>
                  <th className="px-5 py-3.5 font-bold sm:px-6">Composition &amp; Best For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {goldPurityGuideRows.map(
                  ({ karat, purity, ratio, type, bestFor, barWidth }) => (
                    <tr key={karat} className="transition-colors hover:bg-cream/65">
                      <td className="px-5 py-4 align-top sm:px-6">
                        <span className="inline-flex items-center rounded-lg bg-gold-soft px-2.5 py-1 text-sm font-extrabold text-navy">
                          {karat}
                        </span>
                      </td>
                      <td className="px-5 py-4 align-top sm:px-6">
                        <p className="font-extrabold tabular-nums text-navy">{purity}</p>
                        <div
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-gold-border/70"
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-gold-dark to-gold"
                            style={{ width: barWidth }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          {ratio}
                        </p>
                      </td>
                      <td className="px-5 py-4 align-top sm:px-6">
                        <p className="font-semibold text-navy">{type}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted">{bestFor}</p>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
