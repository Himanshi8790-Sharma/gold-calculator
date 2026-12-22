/**
 * Official US Mint bullion coin specifications.
 * Actual fine gold content (troy ounces) is guaranteed by the U.S. government;
 * gross weights include alloying metals for durability (Eagle = 22K; Buffalo = 24K).
 */

export type UsCoinId =
  | 'eagle-1'
  | 'eagle-1-2'
  | 'eagle-1-4'
  | 'eagle-1-10'
  | 'buffalo-1'

export interface UsCoinSpec {
  id: UsCoinId
  series: 'American Gold Eagle' | 'American Gold Buffalo'
  name: string
  denomination: string
  faceValueUsd: number
  karat: 22 | 24
  fineness: string
  composition: string
  fineGoldOz: number
  grossWeightGrams: number
  diameterMm: number
}

export const US_GOLD_COINS: readonly UsCoinSpec[] = [
  {
    id: 'eagle-1',
    series: 'American Gold Eagle',
    name: '1 oz American Gold Eagle',
    denomination: '1 oz',
    faceValueUsd: 50,
    karat: 22,
    fineness: '916.7',
    composition: '91.67% gold, 3% silver, 5.33% copper',
    fineGoldOz: 1.0,
    grossWeightGrams: 33.931,
    diameterMm: 32.7,
  },
  {
    id: 'eagle-1-2',
    series: 'American Gold Eagle',
    name: '1/2 oz American Gold Eagle',
    denomination: '1/2 oz',
    faceValueUsd: 25,
    karat: 22,
    fineness: '916.7',
    composition: '91.67% gold, 3% silver, 5.33% copper',
    fineGoldOz: 0.5,
    grossWeightGrams: 16.966,
    diameterMm: 27.0,
  },
  {
    id: 'eagle-1-4',
    series: 'American Gold Eagle',
    name: '1/4 oz American Gold Eagle',
    denomination: '1/4 oz',
    faceValueUsd: 10,
    karat: 22,
    fineness: '916.7',
    composition: '91.67% gold, 3% silver, 5.33% copper',
    fineGoldOz: 0.25,
    grossWeightGrams: 8.483,
    diameterMm: 22.0,
  },
  {
    id: 'eagle-1-10',
    series: 'American Gold Eagle',
    name: '1/10 oz American Gold Eagle',
    denomination: '1/10 oz',
    faceValueUsd: 5,
    karat: 22,
    fineness: '916.7',
    composition: '91.67% gold, 3% silver, 5.33% copper',
    fineGoldOz: 0.1,
    grossWeightGrams: 3.393,
    diameterMm: 16.5,
  },
  {
    id: 'buffalo-1',
    series: 'American Gold Buffalo',
    name: '1 oz American Gold Buffalo',
    denomination: '1 oz',
    faceValueUsd: 50,
    karat: 24,
    fineness: '999.9',
    composition: '99.99% fine gold',
    fineGoldOz: 1.0,
    grossWeightGrams: 31.108,
    diameterMm: 32.7,
  },
] as const

export const US_SALES_TAX_NOTE =
  'Optional manual rate (not verified tax advice). Actual US sales tax varies by state, county, city, and product type — investment bullion may be exempt in many states while jewelry is commonly taxed. Confirm your local rate with your dealer.'
