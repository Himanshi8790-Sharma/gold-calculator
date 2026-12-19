import type { ReactNode } from 'react'
import { inputClass } from '@/lib/styles'
import Icon from './Icon'

interface FieldProps {
  title: string
  children: ReactNode
}

export function Field({ title, children }: FieldProps) {
  return (
    <label className="grid min-w-0 gap-2 text-sm font-semibold text-navy">
      {title}
      {children}
    </label>
  )
}

interface SelectProps {
  children: ReactNode
  value: string
  onChange: (value: string) => void
}

export function Select({ children, value, onChange }: SelectProps) {
  return (
    <span className="relative block min-w-0">
      <select
        className={`${inputClass} appearance-none pr-8`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {children}
      </select>
      <Icon
        name="down"
        className="pointer-events-none absolute top-4 right-3 size-4 text-muted"
      />
    </span>
  )
}
