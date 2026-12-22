'use client'

import { useState } from 'react'
import Icon from '@/components/common/Icon'

interface ResultActionsProps {
  summaryText: string
  disabled?: boolean
}

export default function ResultActions({ summaryText, disabled = false }: ResultActionsProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = summaryText
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div data-no-print="true" className="mt-3 grid grid-cols-2 gap-2.5">
      <button
        type="button"
        disabled={disabled}
        onClick={() => void handleCopy()}
        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-navy-border bg-navy-surface px-3 py-2 text-xs font-semibold text-[#e0e7f5] transition-colors hover:border-gold/60 hover:text-gold-light disabled:opacity-50"
      >
        <Icon name={copied ? 'check' : 'copy'} className="size-3.5 text-gold-light" />
        {copied ? 'Copied!' : 'Copy Summary'}
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => window.print()}
        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-navy-border bg-navy-surface px-3 py-2 text-xs font-semibold text-[#e0e7f5] transition-colors hover:border-gold/60 hover:text-gold-light disabled:opacity-50"
      >
        <Icon name="printer" className="size-3.5 text-gold-light" />
        Print Estimate
      </button>
    </div>
  )
}
