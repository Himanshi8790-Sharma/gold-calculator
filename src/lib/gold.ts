import {
  GRAMS_PER_TROY_OUNCE,
  STANDARD_KARATS,
  UNIT_FACTORS,
  calculateRatePerGram,
  type StandardKarat,
  type WeightUnit,
} from "./goldMath";

export const navItems = [
  { label: "Home", href: "/" },
  { label: "Calculator", href: "/" },
  { label: "Gold Price Guide", href: "/gold-price-guide/" },
  { label: "How It Works", href: "/how-it-works/" },
  { label: "About Us", href: "/about/" },
  { label: "FAQ", href: "/faq/" },
  { label: "Blog", href: "/blog/" },
  { label: "Contact Us", href: "/contact-us/" },
] as const;

export const footerLinks = {
  tools: [
    { label: "Home", href: "/" },
    { label: "Calculator", href: "/gold-calculator/" },
    { label: "Price Guide", href: "/gold-price-guide/" },
    { label: "Blog", href: "/blog/" },
    { label: "How It Works", href: "/how-it-works/" },
  ],
  company: [
    { label: "About Us", href: "/about/" },
    { label: "Contact", href: "/contact-us/" },
    { label: "FAQs", href: "/faq/" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy-policy/" },
    { label: "Terms & Condition", href: "/terms-conditions/" },
    { label: "Disclaimer", href: "/disclaimer/" },
  ],
} as const;

export const karats = STANDARD_KARATS;

export const priceGuideKarats = [24, 22, 18] as const;

export interface KaratMetadata {
  karat: StandardKarat;
  label: string;
  purityPercent: number;
  percentLabel: string;
  fineness: string;
  ratioLabel: string;
  type: "Pure gold" | "Gold alloy";
  bestFor: string;
  barWidth: string;
}

export const karatMeta: Record<StandardKarat, KaratMetadata> = {
  12: {
    karat: 12,
    label: "12K",
    purityPercent: 50,
    percentLabel: "50.00%",
    fineness: "500",
    ratioLabel: "12 / 24 parts",
    type: "Gold alloy",
    bestFor: "Specialty & vintage gold alloys",
    barWidth: "50%",
  },
  14: {
    karat: 14,
    label: "14K",
    purityPercent: 58.333,
    percentLabel: "58.333%",
    fineness: "583.33",
    ratioLabel: "14 / 24 parts",
    type: "Gold alloy",
    bestFor: "US theoretical 14K (see 14K 585 for 58.5% actual)",
    barWidth: "58.33%",
  },
  16: {
    karat: 16,
    label: "16K",
    purityPercent: 66.667,
    percentLabel: "66.667%",
    fineness: "667",
    ratioLabel: "16 / 24 parts",
    type: "Gold alloy",
    bestFor: "Mid-high karat jewelry & custom pieces",
    barWidth: "66.67%",
  },
  18: {
    karat: 18,
    label: "18K",
    purityPercent: 75,
    percentLabel: "75%",
    fineness: "750",
    ratioLabel: "18 / 24 parts",
    type: "Gold alloy",
    bestFor: "Fine everyday jewelry & designer rings",
    barWidth: "75%",
  },
  22: {
    karat: 22,
    label: "22K",
    purityPercent: 91.667,
    percentLabel: "91.667%",
    fineness: "916.67",
    ratioLabel: "22 / 24 parts",
    type: "Gold alloy",
    bestFor: "Traditional fine jewelry & 22K coins",
    barWidth: "91.67%",
  },
  24: {
    karat: 24,
    label: "24K",
    purityPercent: 100,
    percentLabel: "100% theoretical",
    fineness: "1000 theoretical",
    ratioLabel: "24 / 24 parts",
    type: "Pure gold",
    bestFor:
      "Theoretical pure gold benchmark (999 / 999.9 bars use actual fineness)",
    barWidth: "100%",
  },
};

export const gramsPerOunce = GRAMS_PER_TROY_OUNCE;

export const units = UNIT_FACTORS;

export const unitLabels: Record<WeightUnit, string> = {
  g: "Grams (g)",
  "oz t": "Troy ounces (oz t)",
  dwt: "Pennyweight (dwt)",
  gr: "Grains (gr)",
  kg: "Kilograms (kg)",
};

export const currencyNames = {
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  CAD: "Canadian Dollar",
  AUD: "Australian Dollar",
  INR: "Indian Rupee",
} as const;

export type Currency = keyof typeof currencyNames;
export type Unit = WeightUnit;
export type FeedStatus = "checking" | "live" | "delayed" | "stale" | "offline";

export const currencyLocales: Record<Currency, string> = {
  USD: "en-US",
  EUR: "en-US",
  GBP: "en-GB",
  CAD: "en-CA",
  AUD: "en-AU",
  INR: "en-IN",
};

export interface CalculatorInputs {
  currency: Currency;
  weight: string;
  unit: Unit;
  karat: number;
  making: string;
  tax: string;
}

export interface GoldQuote {
  price: number;
  updatedAt: string;
}

export interface FxRates {
  date: string;
  rates: Record<Currency, number>;
}

export const defaultInputs: CalculatorInputs = {
  currency: "USD",
  weight: "10",
  unit: "g",
  karat: 22,
  making: "0",
  tax: "0",
};

export const referenceQuote: GoldQuote = {
  price: 3657.75,
  updatedAt: "2026-12-19T05:45:10Z",
};

export const referenceFx: FxRates = {
  date: "2026-12-18",
  rates: {
    USD: 1,
    EUR: 0.93423,
    GBP: 0.78146,
    CAD: 1.4437,
    AUD: 1.546,
    INR: 92.31,
  },
};

export const formatMoney = (value: number, currency: Currency) => {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(currencyLocales[currency], {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
};

export const formatWeight = (value: number, decimals = 4) => {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(safe);
};

export const formatDateTime = (date: string) => {
  const parsed = new Date(date);
  if (!Number.isFinite(parsed.getTime())) return "Unknown timestamp";
  return (
    new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }).format(parsed) + " UTC"
  );
};

export const getFeedStatusLabel = (feed: FeedStatus): string => {
  switch (feed) {
    case "live":
      return "Live market rate";
    case "delayed":
      return "Delayed market quote";
    case "stale":
      return "Last live quote · refresh failed";
    case "checking":
      return "Reference quote · checking feed";
    default:
      return "Reference quote · feed unavailable";
  }
};

export const calculatePricePerGram = (
  quote: GoldQuote,
  fx: FxRates,
  currency: Currency,
  karat = 24,
) =>
  calculateRatePerGram(quote.price, fx.rates[currency], {
    mode: "karat",
    karat,
  });

export const faqs = [
  {
    question: "What is gold purity and how is it measured?",
    answer:
      "Gold purity is measured in karats, out of 24. For example, 18K gold is 18 parts gold out of 24, or 75% pure. The remaining 25% consists of other metals.",
  },
  {
    question: "How do I weigh gold for an accurate estimate?",
    answer:
      "Use a calibrated digital scale and weigh only the gold alloy. Exclude stones, clasps made from other metals, and other non-gold parts. Select the same unit in the calculator that your scale uses.",
  },
  {
    question:
      "What is the difference between a troy ounce and a regular ounce?",
    answer:
      "A troy ounce is about 31.1035 grams, while a regular ounce is about 28.3495 grams. Gold markets quote prices per troy ounce. If your scale uses regular ounces, convert your measurement to grams before entering it.",
  },
  {
    question: "Where does the gold price come from?",
    answer:
      "Gold quotes come from Gold API in US dollars per troy ounce. The page checks for a new quote every minute and shows the provider’s timestamp. Converted currencies use Frankfurter’s daily exchange rates. A reference quote is labeled when live pricing is unavailable.",
  },
  {
    question: "Is the estimate what a jeweler or dealer will pay me?",
    answer:
      "Not necessarily. This calculator estimates the metal value at the quoted rate and can add making charges and tax for a purchase estimate. Dealer margins, refining fees, and local market conditions can affect what you actually pay or receive.",
  },
] as const;

export const homeFaqs = [
  {
    question: "What is gold purity and how is it measured?",
    answer:
      "Gold purity is the share of pure gold in an item, measured in karats out of 24. For example, 18K is 75% gold and 14K is 58.33%. It can also be shown as fineness, such as 750 or 585.",
  },
  {
    question: "How do I weigh gold for an accurate estimate?",
    answer:
      "Use a digital scale that reads to at least 0.01 g. Weigh only the gold, leaving out stones and non-gold parts, and weigh items of different karats separately. If stones can't be removed, ask a jeweler for the net gold weight.",
  },
  {
    question:
      "What is the difference between a troy ounce and a regular ounce?",
    answer:
      "A troy ounce is about 31.10 grams, while a regular (avoirdupois) ounce is about 28.35 grams. Gold is priced in troy ounces, so select the correct unit in the gold calculator.",
  },
  {
    question: "Where does the gold price come from?",
    answer:
      "Spot quotes come from Gold API, and currency exchange rates come from Frankfurter. The gold price today is an indicative market rate, so local retail prices may differ.",
  },
  {
    question: "Is the estimate what a jeweler or dealer will pay me?",
    answer:
      "Not usually. The estimate reflects the value of the gold content. Buyers typically offer less to cover testing, refining and their margin, so compare a few quotes before selling.",
  },
] as const;

export const faqPageItems = [
  {
    question: "What is gold purity and how is it measured?",
    answer:
      "Purity is the amount of pure gold in an item compared with its total weight. In the US it's usually shown in karats out of 24, so 12K is half gold.",
  },
  {
    question: "How do I weigh gold for an accurate estimate?",
    answer:
      "Use a digital scale, set it to zero and check which unit it shows. Leave out stones and non-gold parts, and weigh each karat group separately.",
  },
  {
    question: "What is the difference between a troy ounce and a regular ounce?",
    answer:
      "A troy ounce weighs about 31.10 grams and is used for precious metals. A regular ounce weighs about 28.35 grams.",
  },
  {
    question: "Where does the gold price come from?",
    answer:
      "The spot quote comes from Gold API. Frankfurter supplies the daily exchange rates used for other currencies.",
  },
  {
    question: "Is the estimate what a jeweler or dealer will pay me?",
    answer:
      "Usually not. Buyers may deduct testing and refining costs and their margin. Use Sell Gold mode to see how a deduction changes your payout.",
  },
  {
    question: "What does the Gold Calculator estimate?",
    answer:
      "It estimates the value of the gold in your item. It doesn't value gemstones, brand, craftsmanship or collector appeal.",
  },
  {
    question: "How do 24K, 22K, and 18K gold affect the estimate?",
    answer:
      "Higher karats contain more gold. At an example 24K rate of $100 per gram, 10 g is worth $1,000 at 24K, about $916.67 at 22K and $750 at 18K.",
  },
  {
    question: "How is the gold price calculated?",
    answer:
      "The spot price per troy ounce is divided by 31.1034768 to get the 24K gram rate. That rate is then multiplied by your karat ÷ 24.",
  },
  {
    question: "Which weight units can I enter?",
    answer:
      "You can use grams, troy ounces, kilograms or pennyweight (DWT). One pennyweight is about 1.555 grams.",
  },
  {
    question: "What are making charges?",
    answer:
      "They cover the labor and craftsmanship involved in making jewelry. They raise the purchase price but don't add to the melt value.",
  },
  {
    question: "Can I use the calculator for gold coins and bars?",
    answer:
      "Yes. Enter the pure or total gold weight with the matching purity. For pure gold weight, select 24K; collector premiums aren't included.",
  },
] as const;

export const policies = {
  "Privacy Policy":
    "The figures you enter are processed on this page and aren't sent to our pricing providers. To load market data and fonts, your browser connects to Gold API, Frankfurter and Google Fonts, which may receive standard request details such as your IP address and browser type.",
  Terms:
    "Our gold calculator is free to use and is meant for general information only. Gold prices, exchange rates and results can change at any time, and we don't guarantee their accuracy. An estimate isn't an appraisal, a purchase offer or financial advice.",
  Disclaimer:
    "Results from our gold calculator are estimates for general information. They aren't financial or tax advice, a professional appraisal or an offer to buy or sell. Before any transaction, check your item's karat and weight, the current price, fees and tax with a jeweler or dealer.",
} as const;

export type PolicyKey = keyof typeof policies;

export const policyDetails = {
  "privacy-policy": {
    key: "Privacy Policy" as PolicyKey,
    title: "Privacy Policy",
    description:
      "How GoldCalculator.us.com handles your calculator inputs and market data requests.",
    sections: [
      {
        heading: "Local calculation only",
        body: policies["Privacy Policy"],
      },
      {
        heading: "Cookies and accounts",
        body: "You can use the calculator without creating an account, setting a password or giving payment details. We don't store your calculator entries on our servers. This site does not currently use tracking cookies, browser storage, analytics scripts, or advertising.",
      },
      {
        heading: "Third-party services",
        body: "Spot quotes come from Gold API and exchange rates from Frankfurter, while Google Fonts supplies our typefaces. Each service handles request data under its own privacy policy, so please review those for details.",
      },
      {
        heading: "Contact messages",
        body: "If you use our contact form, we receive your name, email address, topic and message, and use them to respond to you.",
      },
    ],
  },
  terms: {
    key: "Terms" as PolicyKey,
    title: "Terms & Conditions",
    description: "The rules for using GoldCalculator.us.com.",
    sections: [
      {
        heading: "Informational use",
        body: policies.Terms,
      },
      {
        heading: "Accuracy and availability",
        body: "We try to keep the site working and connected to current market data. Feed outages, network delays and rounding can still cause errors or differences, so confirm prices with your dealer before you buy or sell. To the extent the law allows, we aren't liable for losses from relying on the results.",
      },
      {
        heading: "Permitted usage",
        body: "You're welcome to use the calculator for personal research, price comparisons and learning. You may not scrape the site, send abusive or excessive automated requests, or interfere with the price services it relies on.",
      },
    ],
  },
  disclaimer: {
    key: "Disclaimer" as PolicyKey,
    title: "Disclaimer",
    description:
      "Please read this before relying on any gold value estimate or pricing information.",
    sections: [
      {
        heading: "Not financial advice",
        body: policies.Disclaimer,
      },
      {
        heading: "Dealer pricing differences",
        body: "The spot price is a wholesale benchmark for pure gold, so a shop's quote will usually differ. It may reflect refining costs, the gap between buying and selling prices, testing or hallmarking fees, wastage, making charges and local taxes. Ask for an itemized quote and compare more than one.",
      },
      {
        heading: "Currency conversions",
        body: "Estimates in currencies other than US dollars use daily reference rates from Frankfurter. Your bank or card provider may apply a different rate or add conversion fees, so the final amount you pay or receive can differ.",
      },
    ],
  },
} as const;

export const methodologySteps = [
  {
    icon: "scale",
    title: "Enter the weight",
    description:
      "Weigh the gold without stones or non-gold parts. The calculator converts your selected unit to grams.",
  },
  {
    icon: "diamond",
    title: "Select the purity",
    description:
      "Choose the karat stamped on your item. Divide the karat by 24 to find its pure gold fraction.",
  },
  {
    icon: "trend",
    title: "Apply the spot rate",
    description:
      "The spot quote per troy ounce is divided by 31.1034768 to find the 24K price per gram.",
  },
  {
    icon: "calculator",
    title: "Add charges and tax",
    description:
      "Making charges are added to the metal value. Tax is applied to that subtotal to find the final total.",
  },
] as const;

export const whyUseItems = [
  {
    icon: "shield",
    title: "Free, no account needed",
    description:
      "Check as many gold items as you like. There are no fees or sign-up forms.",
  },
  {
    icon: "bolt",
    title: "Fast and simple",
    description:
      "Enter the weight and karat to get a result in your chosen currency.",
  },
  {
    icon: "calculator",
    title: "Transparent estimates",
    description:
      "See the metal value, making charges, and tax separately, with a timestamp on the market quote.",
  },
] as const;

export const workedExampleRows = [
  {
    label: "Base value (10 × 0.75 × $100)",
    amount: "$750.00",
    highlight: false,
  },
  { label: "Making charges", amount: "$50.00", highlight: false },
  { label: "Tax (5% of $800)", amount: "$40.00", highlight: false },
  { label: "Estimated purchase total", amount: "$840.00", highlight: true },
] as const;

export const howItWorksStepsHome = [
  {
    step: "01",
    icon: "scale",
    title: "Weight Input",
    description:
      "Enter your gold's weight in grams, troy ounces, pennyweight or kilograms.",
  },
  {
    step: "02",
    icon: "diamond",
    title: "Karat Selection",
    description:
      "Choose the purity stamped on your item. The tool works as a 10K, 14K, 18K or 24K gold calculator, with a 22K option too.",
  },
  {
    step: "03",
    icon: "trend",
    title: "Live Gold Price Feed",
    description:
      "The calculator applies the current 24K spot price per gram, so your estimate reflects the gold rate today.",
  },
  {
    step: "04",
    icon: "calculator",
    title: "Calculation",
    description:
      "It multiplies weight by purity and spot price, then adds any making charges and tax you enter.",
  },
] as const;

export const goldPurityGuideRows = [
  {
    karat: "24K",
    purity: "99.9%",
    ratio: "24/24",
    type: "Pure gold",
    bestFor: "Investment bars, coins and bullion",
    barWidth: "100%",
  },
  {
    karat: "22K",
    purity: "91.67%",
    ratio: "22/24",
    type: "Gold alloy",
    bestFor: "Traditional fine jewelry and bridal pieces",
    barWidth: "91.67%",
  },
  {
    karat: "18K",
    purity: "75%",
    ratio: "18/24",
    type: "Gold alloy",
    bestFor: "Fine everyday jewelry and designer rings",
    barWidth: "75%",
  },
  {
    karat: "14K",
    purity: "58.33%",
    ratio: "14/24",
    type: "Gold alloy",
    bestFor: "Durable daily-wear rings and chains",
    barWidth: "58.33%",
  },
  {
    karat: "10K",
    purity: "41.67%",
    ratio: "10/24",
    type: "Gold alloy",
    bestFor: "Budget-friendly, more scratch-resistant jewelry",
    barWidth: "41.67%",
  },
] as const;

export const exampleDetailsRows = [
  { detail: "Gold Weight", value: "10 g", highlight: false },
  { detail: "Purity", value: "18K", highlight: false },
  { detail: "Pure Gold Content", value: "7.5 g", highlight: false },
  { detail: "24K Rate", value: "$100/g", highlight: false },
  { detail: "Base Gold Value", value: "$750", highlight: true },
] as const;

export const whyChooseFeatures = [
  {
    icon: "shield",
    title: "Free Gold Value Calculation",
    description:
      "Estimate the metal value of jewelry, coins and bars for free, with unlimited calculations.",
  },
  {
    icon: "bolt",
    title: "Simple and User-Friendly Interface",
    description:
      "Clean inputs and clear labels make our gold calculator easy to use on desktop or mobile.",
  },
  {
    icon: "layers",
    title: "Multiple Gold Purity Options",
    description:
      "Switch between 10K, 14K, 18K, 22K and 24K, and enter weight in grams, troy ounces, pennyweight or kilograms.",
  },
  {
    icon: "calculator",
    title: "Transparent Calculation Breakdown",
    description:
      "Review base gold value, making charges, and tax separately so you know where every number comes from.",
  },
  {
    icon: "clock",
    title: "Updated Gold Market Reference",
    description:
      "Check the gold price today using market spot quotes with a visible timestamp. Reference data is clearly labeled when the live feed is unavailable.",
  },
  {
    icon: "userCheck",
    title: "No Registration Required",
    description:
      "Start calculating right away, with no sign-up forms, passwords or personal accounts.",
  },
] as const;

export const goldValueFactors = [
  {
    number: "01",
    icon: "scale",
    title: "Gold Weight",
    description:
      "Heavier items contain more metal and have a higher base value. Weigh only the gold alloy, leaving out stones and non-gold parts.",
  },
  {
    number: "02",
    icon: "diamond",
    title: "Gold Purity",
    description:
      "Purity is measured in karats out of 24. At the same weight, 18K holds more pure gold than 14K or 10K, so its melt value is higher.",
  },
  {
    number: "03",
    icon: "trend",
    title: "Current Gold Market Price",
    description:
      "Gold spot rates move throughout the trading day with global demand and currency shifts. Our gold price calculator uses the latest available 24K spot rate to reflect the gold price today.",
  },
  {
    number: "04",
    icon: "percent",
    title: "Making Charges and Taxes",
    description:
      "When buying jewelry, making charges and applicable taxes raise the final total above the metal value. They don't increase the amount of pure gold inside.",
  },
] as const;

export const goldUseCases = [
  {
    icon: "sparkles",
    title: "Gold Jewelry",
    description:
      "Estimate the gold value of rings, necklaces, bangles and bracelets before buying, insuring or comparing quotes. Use the 14K or 18K option to match your item's stamp.",
    tag: "Rings · Necklaces · Bracelets",
  },
  {
    icon: "coins",
    title: "Gold Coins",
    description:
      "Calculate the approximate melt value of gold coins from their weight and karat purity. Collector coins may sell for more than their metal value.",
    tag: "Bullion & Collector Coins",
  },
  {
    icon: "gold",
    title: "Gold Bars",
    description:
      "Estimate the metal value of investment bars from their stamped weight and fineness. For 999 or 999.9 bars, select 24K to check their value at the gold price today.",
    tag: "Bullion Bars & Ingots",
  },
] as const;
