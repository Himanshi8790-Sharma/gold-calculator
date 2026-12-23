'use client'

import { useState } from 'react'
import Icon from '@/components/common/Icon'

interface CopyArticleLinkProps {
  url: string
  label?: string
  variant?: 'hero' | 'light'
}

export default function CopyArticleLink({
  url,
  label = 'Share Link',
  variant = 'hero',
}: CopyArticleLinkProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : url
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const classes =
    variant === 'light'
      ? 'inline-flex min-h-10 items-center gap-2 rounded-full border border-gold-border bg-gold-tint px-4 py-2 text-xs font-bold text-navy transition-colors hover:border-gold hover:bg-gold-soft sm:text-sm'
      : 'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 text-xs font-bold text-white transition-colors hover:border-gold/60 hover:bg-gold hover:text-navy-deep'

  return (
    <button type="button" onClick={() => void handleCopy()} className={classes}>
      <Icon
        name={copied ? 'check' : 'copy'}
        className={`size-3.5 ${variant === 'light' ? 'text-gold-dark' : ''}`}
      />
      {copied ? 'Link Copied!' : label}
    </button>
  )
}
