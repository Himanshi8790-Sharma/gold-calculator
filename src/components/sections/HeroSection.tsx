'use client'

import { useState } from 'react'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

const highlights = [
  { icon: 'shield', label: 'No sign-up' },
  { icon: 'trend', label: 'Market-based rates' },
  { icon: 'calculator', label: 'Itemized estimates' },
] as const

export default function HeroSection() {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <section className="relative isolate overflow-hidden bg-[#0b1531] text-white">
      <div className={`${containerClass} relative pt-12 pb-21 sm:pt-[62px] sm:pb-[101px]`}>
        <div
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[61%] md:block"
          aria-hidden={imageFailed || undefined}
        >
          {!imageFailed ? (
            <img
              src="/gold-bullion.webp"
              width={1200}
              height={800}
              alt="Stacked fine gold bullion bars on a dark navy surface"
              fetchPriority="high"
              decoding="async"
              onError={() => setImageFailed(true)}
              className="absolute inset-0 size-full object-cover object-[center_48%] [mask-image:linear-gradient(to_right,transparent,black_29%,black_85%,transparent)]"
            />
          ) : (
            <Icon
              name="gold"
              className="absolute top-1/2 right-16 size-64 -translate-y-1/2 text-gold"
            />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(0deg,#0b1531_1%,transparent_23%,transparent_87%,#0b1531_100%)]" />
        </div>

        <div className="max-w-[610px] md:max-w-[57%]">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#786745] bg-[#d4a843]/10 px-3.5 py-1.5 text-xs font-bold tracking-[.12em] text-[#f2d589] uppercase">
            <Icon name="diamond" className="size-4" /> FREE ONLINE TOOL · GOLD CALCULATOR
          </span>
          <h1 className="mt-5 text-[clamp(2.45rem,5.1vw,4.5rem)] leading-[1.04] font-bold tracking-[-.061em]">
            Gold Calculator: Find Your Gold&apos;s{' '}
            <span className="block text-[#ebc56c]">Value Instantly</span>
          </h1>
          <p className="mt-5 max-w-[505px] text-base leading-relaxed text-[#d4deee] sm:text-[17px]">
            Use our free gold price calculator to estimate what your gold is worth. Enter the
            weight, choose 10K, 14K, 18K or 24K purity, and get an instant value based on the
            current gold spot price.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[#e2e8f4]">
            {highlights.map(({ icon, label }) => (
              <span key={label} className="flex items-center gap-2">
                <Icon name={icon} className="size-[17px] text-[#eac166]" /> {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
