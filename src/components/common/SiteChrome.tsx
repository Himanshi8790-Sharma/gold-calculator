'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import Footer from './Footer'
import Header from './Header'
import SpotPriceTicker from './SpotPriceTicker'

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')

  if (isAdmin) {
    return <main id="main-content" className="min-h-screen flex-1">{children}</main>
  }

  return (
    <>
      <Header />
      <SpotPriceTicker />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  )
}
