import {
  GRAMS_PER_TROY_OUNCE,
  STANDARD_KARATS,
  UNIT_FACTORS,
  calculateRatePerGram,
  type StandardKarat,
  type WeightUnit,
} from './goldMath'

export const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Calculator', href: '/gold-calculator' },
  { label: 'Gold Price Guide', href: '/gold-price-guide' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'About Us', href: '/about' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact Us', href: '/contact' },
] as const

export const footerLinks = {
  tools: [
    { label: 'Home', href: '/' },
    { label: 'Calculator', href: '/gold-calculator' },
    { label: 'Price Guide', href: '/gold-price-guide' },
    { label: 'Blog', href: '/blog' },
    { label: 'How It Works', href: '/how-it-works' },
  ],
  company: [
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'FAQs', href: '/faq' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms of Use', href: '/terms' },
    { label: 'Disclaimer', href: '/disclaimer' },
  ],
} as const

export const karats = STANDARD_KARATS

export const priceGuideKarats = [24, 22, 18] as const

export interface KaratMetadata {
  karat: StandardKarat
  label: string
  purityPercent: number
  percentLabel: string
  fineness: string
  ratioLabel: string
  type: 'Pure gold' | 'Gold alloy'
  bestFor: string
  barWidth: string
}

export const karatMeta: Record<StandardKarat, KaratMetadata> = {
  12: {
    karat: 12,
    label: '12K',
    purityPercent: 50,
    percentLabel: '50.00%',
    fineness: '500',
    ratioLabel: '12 / 24 parts',
    type: 'Gold alloy',
    bestFor: 'Specialty & vintage gold alloys',
    barWidth: '50%',
  },
  14: {
    karat: 14,
    label: '14K',
    purityPercent: 58.333,
    percentLabel: '58.333%',
    fineness: '583.33',
    ratioLabel: '14 / 24 parts',
    type: 'Gold alloy',
    bestFor: 'US theoretical 14K (see 14K 585 for 58.5% actual)',
    barWidth: '58.33%',
  },
  16: {
    karat: 16,
    label: '16K',
    purityPercent: 66.667,
    percentLabel: '66.667%',
    fineness: '667',
    ratioLabel: '16 / 24 parts',
    type: 'Gold alloy',
    bestFor: 'Mid-high karat jewelry & custom pieces',
    barWidth: '66.67%',
  },
  18: {
    karat: 18,
    label: '18K',
    purityPercent: 75,
    percentLabel: '75%',
    fineness: '750',
    ratioLabel: '18 / 24 parts',
    type: 'Gold alloy',
    bestFor: 'Fine everyday jewelry & designer rings',
    barWidth: '75%',
  },
  22: {
    karat: 22,
    label: '22K',
    purityPercent: 91.667,
    percentLabel: '91.667%',
    fineness: '916.67',
    ratioLabel: '22 / 24 parts',
    type: 'Gold alloy',
    bestFor: 'Traditional fine jewelry & 22K coins',
    barWidth: '91.67%',
  },
  24: {
    karat: 24,
    label: '24K',
    purityPercent: 100,
    percentLabel: '100% theoretical',
    fineness: '1000 theoretical',
    ratioLabel: '24 / 24 parts',
    type: 'Pure gold',
    bestFor: 'Theoretical pure gold benchmark (999 / 999.9 bars use actual fineness)',
    barWidth: '100%',
  },
}

export const gramsPerOunce = GRAMS_PER_TROY_OUNCE

export const units = UNIT_FACTORS

export const unitLabels: Record<WeightUnit, string> = {
  g: 'Grams (g)',
  'oz t': 'Troy ounces (oz t)',
  dwt: 'Pennyweight (dwt)',
  gr: 'Grains (gr)',
  kg: 'Kilograms (kg)',
}

export const currencyNames = {
  USD: 'US Dollar',
  EUR: 'Euro',
  GBP: 'British Pound',
  CAD: 'Canadian Dollar',
  AUD: 'Australian Dollar',
  INR: 'Indian Rupee',
} as const

export type Currency = keyof typeof currencyNames
export type Unit = WeightUnit
export type FeedStatus = 'checking' | 'live' | 'delayed' | 'stale' | 'offline'

export const currencyLocales: Record<Currency, string> = {
  USD: 'en-US',
  EUR: 'en-US',
  GBP: 'en-GB',
  CAD: 'en-CA',
  AUD: 'en-AU',
  INR: 'en-IN',
}

export interface CalculatorInputs {
  currency: Currency
  weight: string
  unit: Unit
  karat: number
  making: string
  tax: string
}

export interface GoldQuote {
  price: number
  updatedAt: string
}

export interface FxRates {
  date: string
  rates: Record<Currency, number>
}

export const defaultInputs: CalculatorInputs = {
  currency: 'USD',
  weight: '10',
  unit: 'g',
  karat: 22,
  making: '0',
  tax: '0',
}

export const referenceQuote: GoldQuote = {
  price: 3657.75,
  updatedAt: '2026-12-19T05:45:10Z',
}

export const referenceFx: FxRates = {
  date: '2026-12-18',
  rates: {
    USD: 1,
    EUR: 0.93423,
    GBP: 0.78146,
    CAD: 1.4437,
    AUD: 1.546,
    INR: 92.31,
  },
}

export const formatMoney = (value: number, currency: Currency) => {
  const safe = Number.isFinite(value) ? value : 0
  return new Intl.NumberFormat(currencyLocales[currency], {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe)
}

export const formatWeight = (value: number, decimals = 4) => {
  const safe = Number.isFinite(value) ? value : 0
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(safe)
}

export const formatDateTime = (date: string) => {
  const parsed = new Date(date)
  if (!Number.isFinite(parsed.getTime())) return 'Unknown timestamp'
  return (
    new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    }).format(parsed) + ' UTC'
  )
}

export const getFeedStatusLabel = (feed: FeedStatus): string => {
  switch (feed) {
    case 'live':
      return 'Live market rate'
    case 'delayed':
      return 'Delayed market quote'
    case 'stale':
      return 'Last live quote · refresh failed'
    case 'checking':
      return 'Reference quote · checking feed'
    default:
      return 'Reference quote · feed unavailable'
  }
}

export const calculatePricePerGram = (
  quote: GoldQuote,
  fx: FxRates,
  currency: Currency,
  karat = 24
) => calculateRatePerGram(quote.price, fx.rates[currency], { mode: 'karat', karat })

export const faqs = [
  {
    question: 'What is gold purity and how is it measured?',
    answer:
      'Gold purity is measured in karats, out of 24. For example, 18K gold is 18 parts gold out of 24, or 75% pure. The remaining 25% consists of other metals.',
  },
  {
    question: 'How do I weigh gold for an accurate estimate?',
    answer:
      'Use a calibrated digital scale and weigh only the gold alloy. Exclude stones, clasps made from other metals, and other non-gold parts. Select the same unit in the calculator that your scale uses.',
  },
  {
    question: 'What is the difference between a troy ounce and a regular ounce?',
    answer:
      'A troy ounce is about 31.1035 grams, while a regular ounce is about 28.3495 grams. Gold markets quote prices per troy ounce. If your scale uses regular ounces, convert your measurement to grams before entering it.',
  },
  {
    question: 'Where does the gold price come from?',
    answer:
      'Gold quotes come from Gold API in US dollars per troy ounce. The page checks for a new quote every minute and shows the provider’s timestamp. Converted currencies use Frankfurter’s daily exchange rates. A reference quote is labeled when live pricing is unavailable.',
  },
  {
    question: 'Is the estimate what a jeweler or dealer will pay me?',
    answer:
      'Not necessarily. This calculator estimates the metal value at the quoted rate and can add making charges and tax for a purchase estimate. Dealer margins, refining fees, and local market conditions can affect what you actually pay or receive.',
  },
] as const

export const faqPageItems = [
  ...faqs,
  {
    question: 'What does the Gold Calculator estimate?',
    answer:
      'It estimates the metal value of gold from the weight and karat you enter using the available market quote. You can also add making charges and tax for an estimate of those costs. It is not an appraisal or an offer to buy or sell.',
  },
  {
    question: 'How do 24K, 22K, and 18K gold affect the estimate?',
    answer:
      'The calculator uses 24K as its pure-gold reference. 22K is 22 parts gold out of 24 (about 91.7%), and 18K is 18 parts out of 24 (75%). The selected karat scales the 24K price accordingly.',
  },
  {
    question: 'How is the gold price calculated?',
    answer:
      'The 24K spot quote is converted from its USD-per-troy-ounce basis to a price per gram, then converted to your selected currency if needed. The calculator adjusts that price for karat and weight, adds any making charge, and applies the entered tax percentage to the subtotal.',
  },
  {
    question: 'Which weight units can I enter?',
    answer:
      'You can enter grams, kilograms, troy ounces, or pennyweight (dwt). Gold prices are commonly quoted per troy ounce. If your scale measures regular ounces, convert that measurement to a supported unit before entering it.',
  },
  {
    question: 'What are making charges?',
    answer:
      'Making charges are an optional amount you can add to account for the cost of crafting an item. Enter the amount in the selected currency. The calculator adds it to the gold value before applying the tax percentage.',
  },
  {
    question: 'Does the calculator store my entries?',
    answer:
      'Your calculator entries are handled in your browser and are not sent to the market-data providers. No account is required. To retrieve rates, your browser contacts Gold API and Frankfurter; those services may receive standard network request information. See our Privacy Policy for details.',
  },
] as const

export const policies = {
  'Privacy Policy':
    'Your calculator entries stay in this page and are not sent to the pricing providers. Your browser contacts Gold API and Frankfurter for market data and Google Fonts for typography; those services may receive standard request information such as your IP address.',
  Terms:
    'This calculator is free to use for informational purposes. Prices, exchange rates, and calculated estimates may change and are provided without a guarantee of accuracy or availability.',
  Disclaimer:
    'This is an estimate, not financial advice, an appraisal, or an offer to buy or sell gold. Confirm current rates, purity, fees, and applicable tax with your jeweler or dealer before making a transaction.',
} as const

export type PolicyKey = keyof typeof policies

export const policyDetails = {
  'privacy-policy': {
    key: 'Privacy Policy' as PolicyKey,
    title: 'Privacy Policy',
    description:
      'How GoldsCalculator.us.com handles your calculator inputs and market data requests.',
    sections: [
      {
        heading: 'Local calculation only',
        body: policies['Privacy Policy'],
      },
      {
        heading: 'Cookies and accounts',
        body: 'We do not require account registration, passwords, or payment details to use the calculator. No personal calculator entries are stored on our servers.',
      },
      {
        heading: 'Third-party services',
        body: 'Market quotes are requested directly from Gold API and currency exchange rates from Frankfurter. Please review their respective privacy policies for information on how they handle network request metadata.',
      },
    ],
  },
  terms: {
    key: 'Terms' as PolicyKey,
    title: 'Terms of Use',
    description: 'Terms and conditions for using GoldsCalculator.us.com.',
    sections: [
      {
        heading: 'Informational use',
        body: policies.Terms,
      },
      {
        heading: 'Accuracy and availability',
        body: 'We make reasonable efforts to keep the site functional and connected to live market feeds. However, feed interruptions, network delays, or rounding differences may occur.',
      },
      {
        heading: 'Permitted usage',
        body: 'You may use the calculator freely for personal research, price comparisons, and educational estimates. Automated scraping or abusive requests against upstream price APIs are not permitted.',
      },
    ],
  },
  disclaimer: {
    key: 'Disclaimer' as PolicyKey,
    title: 'Disclaimer',
    description: 'Important pricing and financial disclaimer for gold value estimates.',
    sections: [
      {
        heading: 'Not financial advice',
        body: policies.Disclaimer,
      },
      {
        heading: 'Dealer pricing differences',
        body: 'Spot prices reflect benchmark wholesale bullion rates. Local jewelers and dealers typically factor in refining costs, buy-back spreads, hallmarking fees, wastage, making charges, and regional taxes.',
      },
      {
        heading: 'Currency conversions',
        body: 'Non-USD calculations use daily reference exchange rates from Frankfurter. Bank or card conversion rates used in an actual transaction may differ.',
      },
    ],
  },
} as const

export const methodologySteps = [
  {
    icon: 'scale',
    title: 'Enter the weight',
    description:
      'Weigh the gold without stones or non-gold parts. The calculator converts your selected unit to grams.',
  },
  {
    icon: 'diamond',
    title: 'Select the purity',
    description:
      'Choose the karat stamped on your item. Divide the karat by 24 to find its pure gold fraction.',
  },
  {
    icon: 'trend',
    title: 'Apply the spot rate',
    description:
      'The spot quote per troy ounce is divided by 31.1034768 to find the 24K price per gram.',
  },
  {
    icon: 'calculator',
    title: 'Add charges and tax',
    description:
      'Making charges are added to the metal value. Tax is applied to that subtotal to find the final total.',
  },
] as const

export const whyUseItems = [
  {
    icon: 'shield',
    title: 'Free, no account needed',
    description:
      'Check as many gold items as you like. There are no fees or sign-up forms.',
  },
  {
    icon: 'bolt',
    title: 'Fast and simple',
    description:
      'Enter the weight and karat to get a result in your chosen currency.',
  },
  {
    icon: 'calculator',
    title: 'Transparent estimates',
    description:
      'See the metal value, making charges, and tax separately, with a timestamp on the market quote.',
  },
] as const

export const workedExampleRows = [
  { label: 'Base value (10 × 0.75 × $100)', amount: '$750.00', highlight: false },
  { label: 'Making charges', amount: '$50.00', highlight: false },
  { label: 'Tax (5% of $800)', amount: '$40.00', highlight: false },
  { label: 'Estimated purchase total', amount: '$840.00', highlight: true },
] as const

export const howItWorksStepsHome = [
  {
    step: '01',
    icon: 'scale',
    title: 'Weight Input',
    description:
      'Enter how much your gold weighs in grams, troy ounces, pennyweight, or kilograms.',
  },
  {
    step: '02',
    icon: 'diamond',
    title: 'Karat Selection',
    description:
      'Select the purity stamped on your item — choose 12K, 14K, 16K, 18K, 22K, 24K, or enter a custom purity/fineness.',
  },
  {
    step: '03',
    icon: 'trend',
    title: 'Live Gold Price Feed',
    description:
      'The calculator applies the current 24K spot price per gram from a live market feed.',
  },
  {
    step: '04',
    icon: 'calculator',
    title: 'Calculation',
    description:
      'Multiplies weight × purity fraction × spot rate, then adds optional making charges and tax.',
  },
] as const

export const goldPurityGuideRows = [
  {
    karat: '24K',
    purity: '100% theoretical',
    fineness: '1000 theoretical',
    ratio: '24 / 24 parts',
    type: 'Pure gold',
    bestFor: 'Theoretical pure gold spot reference',
    barWidth: '100%',
  },
  {
    karat: '999.9',
    purity: '99.99%',
    fineness: '999.9',
    ratio: 'Actual fineness',
    type: 'Investment bullion',
    bestFor: 'American Gold Buffalo & ultra-pure bars',
    barWidth: '99.99%',
  },
  {
    karat: '999',
    purity: '99.90%',
    fineness: '999',
    ratio: 'Actual fineness',
    type: 'Investment bullion',
    bestFor: 'Fine gold bullion bars & rounds',
    barWidth: '99.9%',
  },
  {
    karat: '22K',
    purity: '91.667%',
    fineness: '916.67',
    ratio: '22 / 24 parts',
    type: 'Gold alloy',
    bestFor: 'Traditional fine jewelry & 22K coins',
    barWidth: '91.67%',
  },
  {
    karat: '18K',
    purity: '75%',
    fineness: '750',
    ratio: '18 / 24 parts',
    type: 'Gold alloy',
    bestFor: 'Fine everyday jewelry & designer rings',
    barWidth: '75%',
  },
  {
    karat: '16K',
    purity: '66.667%',
    fineness: '667',
    ratio: '16 / 24 parts',
    type: 'Gold alloy',
    bestFor: 'Mid-high karat jewelry & custom pieces',
    barWidth: '66.67%',
  },
  {
    karat: '14K 585',
    purity: '58.50%',
    fineness: '585',
    ratio: 'Actual fineness',
    type: 'Gold alloy (stamped 585)',
    bestFor: 'European/stamped 14K jewelry (exact 0.585)',
    barWidth: '58.5%',
  },
  {
    karat: '14K',
    purity: '58.333%',
    fineness: '583.33',
    ratio: '14 / 24 parts',
    type: 'Gold alloy',
    bestFor: 'Theoretical US 14K karat fraction',
    barWidth: '58.33%',
  },
  {
    karat: '12K',
    purity: '50.00%',
    fineness: '500',
    ratio: '12 / 24 parts',
    type: 'Gold alloy',
    bestFor: 'Specialty & vintage gold alloys',
    barWidth: '50%',
  },
] as const

export const exampleDetailsRows = [
  { detail: 'Gold Weight', value: '10 g', highlight: false },
  { detail: 'Purity', value: '18K', highlight: false },
  { detail: 'Pure Gold Content', value: '7.5 g', highlight: false },
  { detail: '24K Rate', value: '$100/g', highlight: false },
  { detail: 'Base Gold Value', value: '$750', highlight: true },
] as const

export const whyChooseFeatures = [
  {
    icon: 'shield',
    title: 'Free Gold Value Calculation',
    description:
      'Estimate the metal value of jewelry, coins, and bars at no cost with unlimited calculations.',
  },
  {
    icon: 'bolt',
    title: 'Simple and User-Friendly Interface',
    description:
      'Clean inputs and clear labels make it easy to check an estimate on desktop or mobile.',
  },
  {
    icon: 'layers',
    title: 'Multiple Gold Purity Options',
    description:
      'Switch effortlessly between 12K, 14K, 16K, 18K, 22K, 24K, or custom fineness across g, oz t, dwt, gr, and kg.',
  },
  {
    icon: 'calculator',
    title: 'Transparent Calculation Breakdown',
    description:
      'Review base gold value, making charges, and tax separately so you know where every number comes from.',
  },
  {
    icon: 'clock',
    title: 'Updated Gold Market Reference',
    description:
      'Uses market spot quotes with a visible timestamp and clearly labels reference data when a feed is unavailable.',
  },
  {
    icon: 'userCheck',
    title: 'No Registration Required',
    description:
      'Start calculating right away — no sign-up forms, passwords, or personal accounts needed.',
  },
] as const

export const goldValueFactors = [
  {
    number: '01',
    icon: 'scale',
    title: 'Gold Weight',
    description:
      'Heavier items contain more metal and carry a higher base value. Always weigh only the gold alloy without stones, clasps, or non-gold parts.',
  },
  {
    number: '02',
    icon: 'diamond',
    title: 'Gold Purity',
    description:
      'Purity is measured in karats out of 24. Higher-karat gold holds a larger share of pure gold per gram, directly increasing the calculated melt value.',
  },
  {
    number: '03',
    icon: 'trend',
    title: 'Current Gold Market Price',
    description:
      'Gold spot rates move throughout the trading day based on global demand and currency shifts. The calculator uses the latest available 24K spot rate.',
  },
  {
    number: '04',
    icon: 'percent',
    title: 'Making Charges and Taxes',
    description:
      'When buying jewelry, making charges and applicable tax raise the final total above the metal value, though they do not increase the weight of pure gold inside.',
  },
] as const

export const goldUseCases = [
  {
    icon: 'sparkles',
    title: 'Gold Jewelry',
    description:
      'Estimate the gold content value of rings, necklaces, bangles, and bracelets before buying, insuring, or comparing quotes.',
    tag: 'Rings · Necklaces · Bracelets',
  },
  {
    icon: 'coins',
    title: 'Gold Coins',
    description:
      'Calculate the approximate melt value of gold coins based on their exact weight and karat purity.',
    tag: 'Bullion & Collector Coins',
  },
  {
    icon: 'gold',
    title: 'Gold Bars',
    description:
      'Estimate the metal value of investment gold bars using their stamped weight, unit, and fineness.',
    tag: 'Bullion Bars & Ingots',
  },
] as const
