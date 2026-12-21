import type { ReactNode } from 'react'
import { h2Class, kickerClass } from '@/lib/styles'

interface SectionIntroProps {
  id?: string
  label: string
  title: string
  children: ReactNode
}

export default function SectionIntro({ id, label, title, children }: SectionIntroProps) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center">
      <p className={kickerClass}>{label}</p>
      <h2 id={id} className={`mt-2 ${h2Class}`}>
        {title}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-muted">{children}</p>
    </div>
  )
}
