import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'
import Footer from '@/components/common/Footer'
import Header from '@/components/common/Header'
import { MarketProvider } from '@/components/common/MarketProvider'
import SpotPriceTicker from '@/components/common/SpotPriceTicker'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Gold Calculator – Estimate Your Gold Value | GoldsCalculator.us.com',
    template: '%s | GoldsCalculator.us.com',
  },
  description:
    'Calculate the value of 12K, 14K, 16K, 18K, 22K, or 24K gold by weight and live US spot price. Estimate melt value, scrap payout, budgets, multi-item lots, and US Mint gold coins.',
  alternates: {
    canonical: 'https://goldscalculator.us.com/',
  },
  icons: {
    icon: [
      { url: '/gold-mark.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png' },
    ],
  },
}

export const viewport: Viewport = {
  themeColor: '#172554',
}

const webAppJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'GoldsCalculator.us.com',
  url: 'https://goldscalculator.us.com/',
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript',
  description:
    'Estimate gold value by weight, purity, and spot price, with optional making charges and tax.',
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col bg-cream">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-3 focus:shadow-lg"
        >
          Skip to main content
        </a>
        <MarketProvider>
          <Header />
          <SpotPriceTicker />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </MarketProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
        />
      </body>
    </html>
  )
}
