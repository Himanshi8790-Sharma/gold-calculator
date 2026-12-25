import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'
import Footer from '@/components/common/Footer'
import Header from '@/components/common/Header'
import JsonLd from '@/components/common/JsonLd'
import { MarketProvider } from '@/components/common/MarketProvider'
import SpotPriceTicker from '@/components/common/SpotPriceTicker'
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  SITE_NAME,
  SITE_URL,
  absoluteUrlImage,
  jsonLdGraph,
  organizationSchema,
  webApplicationSchema,
  websiteSchema,
} from '@/lib/seo'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `Gold Calculator – Estimate Your Gold Value | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'Calculate the value of 12K, 14K, 16K, 18K, 22K, or 24K gold by weight and live US spot price. Estimate melt value, scrap payout, and retail buying costs.',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    siteName: SITE_NAME,
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: absoluteUrlImage(DEFAULT_OG_IMAGE),
        alt: DEFAULT_OG_IMAGE_ALT,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [absoluteUrlImage(DEFAULT_OG_IMAGE)],
  },
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
    shortcut: [{ url: '/favicon.ico', type: 'image/x-icon' }],
    apple: [{ url: '/favicon.ico', type: 'image/x-icon' }],
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#172554',
}

const siteGraph = jsonLdGraph([
  organizationSchema(),
  websiteSchema(),
  webApplicationSchema(),
])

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
        <JsonLd data={siteGraph} />
      </body>
    </html>
  )
}
