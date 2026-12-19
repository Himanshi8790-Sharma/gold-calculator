import Link from 'next/link'
import { containerClass, kickerClass } from '@/lib/styles'

interface PageHeaderProps {
  label: string
  title: string
  description: string
}

export default function PageHeader({ label, title, description }: PageHeaderProps) {
  return (
    <section className="bg-[#0b1531] text-white">
      <div className={`${containerClass} py-12 sm:py-16`}>
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-[#b9c6df]">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[#efca75] hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-white">{title}</li>
          </ol>
        </nav>
        <p className={`${kickerClass} !text-[#efca75]`}>{label}</p>
        <h1 className="mt-2 text-[clamp(2rem,4vw,3.15rem)] leading-tight font-bold tracking-[-.045em]">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#d4deee]">
          {description}
        </p>
      </div>
    </section>
  )
}
