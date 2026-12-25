import Link from 'next/link'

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
        className={`grid size-10 shrink-0 place-items-center overflow-hidden rounded-[10px] ${
          dark ? 'border border-[#75674a] bg-white p-0.5' : 'bg-white'
        }`}
      >
        <img
          src="/logo.webp"
          alt="GoldCalculator logo"
          width={40}
          height={40}
          decoding="async"
          className="size-full object-contain"
        />
      </span>
      <span>
        GoldCalculator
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
