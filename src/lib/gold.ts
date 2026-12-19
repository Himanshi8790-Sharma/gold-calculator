export const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Gold Calculator', href: '/gold-calculator' },
  { label: 'Gold Price Guide', href: '/gold-price-guide' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const

export const footerLinks = {
  tools: [
    { label: 'Home', href: '/' },
    { label: 'Gold Calculator', href: '/gold-calculator' },
    { label: 'Gold Price Guide', href: '/gold-price-guide' },
    { label: 'How It Works', href: '/how-it-works' },
  ],
  company: [
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'FAQs', href: '/how-it-works#faq' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms of Use', href: '/terms' },
    { label: 'Disclaimer', href: '/disclaimer' },
  ],
} as const

export const karats = [10, 14, 18, 22, 24] as const

export const priceGuideKarats = [24, 22, 18] as const

export const gramsPerOunce = 31.1034768

export const units = {
  g: 1,
  'oz t': gramsPerOunce,
  dwt: gramsPerOunce / 20,
  kg: 1000,
} as const

export const unitLabels: Record<Unit, string> = {
  g: 'Grams (g)',
  'oz t': 'Troy ounces',
  dwt: 'Pennyweight',
  kg: 'Kilograms',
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
export type Unit = keyof typeof units
export type FeedStatus = 'checking' | 'live' | 'delayed' | 'offline'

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

export const formatMoney = (value: number, currency: Currency) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
  }).format(value)

export const formatDateTime = (date: string) =>
  new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(date)) + ' UTC'

export const getFeedStatusLabel = (feed: FeedStatus): string => {
  switch (feed) {
    case 'live':
      return 'Live market rate'
    case 'delayed':
      return 'Delayed market quote'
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
) => ((quote.price * fx.rates[currency]) / gramsPerOunce) * (karat / 24)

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
