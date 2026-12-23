import Link from 'next/link'
import Icon from './Icon'

interface BrandProps {
  dark?: boolean
}

export default function Brand({ dark = false }: BrandProps) {
  return (
    <Link
      href="/"
      className={`inline-flex min-h-11 items-center gap-2.5 whitespace-nowrap text-[19px] font-extrabold tracking-[-.055em] ${
        dark ? 'text-white' : 'text-navy'
      }`}
    >
      <span
        className={`grid size-10 place-items-center rounded-[10px] ${
          dark ? 'border border-[#75674a] bg-[#d4a843]/12 text-[#efca75]' : 'bg-navy text-gold'
        }`}
      >
        <Icon name="gold" className="size-6" />
      </span>
      <span>
        GoldsCalculator
        {/* <span
          className={`text-[13px] tracking-[-.02em] ${
            dark ? 'text-gold' : 'text-[#805c17]'
          }`}
        >
          .us.com
        </span> */}
      </span>
    </Link>
  )
}
