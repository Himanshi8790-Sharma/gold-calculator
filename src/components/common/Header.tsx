'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { navItems } from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import Brand from './Brand'
import Icon from './Icon'

export default function Header() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeHomeNav, setActiveHomeNav] = useState<'Home' | 'Calculator'>('Home')

  const isActive = (label: string, href: string) => {
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
    const cleanHref = href === '/' ? '/' : href.replace(/\/+$/, '')
    if (cleanHref === '/') return cleanPath === '/' && label === activeHomeNav
    return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`)
  }

  const handleNavClick = (label: string) => {
    if (label === 'Home' || label === 'Calculator') {
      setActiveHomeNav(label)
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#ebe9e3] bg-white/95 backdrop-blur-sm">
      <div className={`${containerClass} flex h-[73px] items-center justify-between gap-4`}>
        <Brand />

        <nav aria-label="Main navigation" className="hidden items-center gap-4 xl:flex xl:gap-6">
          {navItems.map(({ label, href }) => {
            const active = isActive(label, href)
            return (
              <Link
                key={label}
                href={href}
                onClick={() => handleNavClick(label)}
                aria-current={active ? 'page' : undefined}
                className={`relative inline-flex min-h-11 items-center whitespace-nowrap text-sm font-semibold transition-colors hover:text-[#805c17] ${
                  active
                    ? 'text-[#805c17] after:absolute after:inset-x-0 after:-bottom-[15px] after:h-0.5 after:bg-gold'
                    : 'text-navy'
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center xl:flex">
          <Link
            href="/"
            onClick={() => handleNavClick('Calculator')}
            className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1f326b]"
          >
            <Icon name="calculator" className="size-4 text-gold" />
            Calculate Now
          </Link>
        </div>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="grid size-11 place-items-center rounded-lg border border-line text-navy xl:hidden"
        >
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
      </div>

      <nav
        id="mobile-navigation"
        hidden={!menuOpen}
        aria-label="Mobile navigation"
        className="absolute inset-x-0 top-full border-t border-line bg-white px-5 py-3 shadow-lg xl:hidden"
      >
        <div className="grid gap-1">
          {navItems.map(({ label, href }) => {
            const active = isActive(label, href)
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  handleNavClick(label)
                  setMenuOpen(false)
                }}
                className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#fcf2d7] text-[#805c17]'
                    : 'text-navy hover:bg-cream'
                }`}
              >
                {label}
              </Link>
            )
          })}
          <Link
            href="/"
            onClick={() => {
              handleNavClick('Calculator')
              setMenuOpen(false)
            }}
            className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gold px-4 text-sm font-bold text-[#241c0b] hover:bg-[#e4b951]"
          >
            <Icon name="calculator" className="size-4" />
            Calculate Gold Value
          </Link>
        </div>
      </nav>
    </header>
  )
}
