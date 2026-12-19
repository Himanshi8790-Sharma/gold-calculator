'use client'

import { useState, type FormEvent } from 'react'
import {
  calculatePricePerGram,
  defaultInputs,
  units,
  type CalculatorInputs,
} from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import CalculatorForm from './CalculatorForm'
import EstimateCard from './EstimateCard'
import { useMarket } from '@/components/common/MarketProvider'
import PriceGuideSection from './PriceGuideSection'

interface GoldCalculatorWorkspaceProps {
  overlapHero?: boolean
  showPriceGuide?: boolean
}

export default function GoldCalculatorWorkspace({
  overlapHero = false,
  showPriceGuide = true,
}: GoldCalculatorWorkspaceProps) {
  const [inputs, setInputs] = useState<CalculatorInputs>(defaultInputs)
  const [submitted, setSubmitted] = useState<CalculatorInputs>(defaultInputs)
  const [announcement, setAnnouncement] = useState('')

  const { quote, fx, fxLive, statusLabel } = useMarket()

  const base =
    Number(submitted.weight) *
    units[submitted.unit] *
    calculatePricePerGram(quote, fx, submitted.currency, submitted.karat)
  const making = Number(submitted.making)
  const tax = ((base + making) * Number(submitted.tax)) / 100
  const total = base + making + tax

  const dirty = (Object.keys(inputs) as (keyof CalculatorInputs)[]).some(
    (key) => inputs[key] !== submitted[key]
  )

  const handleUpdate = <K extends keyof CalculatorInputs>(
    key: K,
    value: CalculatorInputs[K]
  ) => {
    setInputs((current) => ({ ...current, [key]: value }))
    setAnnouncement('')
  }

  const handleCalculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted({ ...inputs })
    setAnnouncement('Estimate updated.')
  }

  const handleReset = () => {
    setInputs(defaultInputs)
    setSubmitted(defaultInputs)
    setAnnouncement('Calculator reset.')
  }

  return (
    <>
      <section
        id="calculator"
        aria-label="Gold calculator and estimate"
        className={`${containerClass} relative z-10 grid scroll-mt-24 gap-5 lg:grid-cols-[1.36fr_1fr] ${
          overlapHero ? '-mt-10' : 'pt-10 pb-6 sm:pt-12'
        }`}
      >
        <CalculatorForm
          inputs={inputs}
          spotPricePerGram={calculatePricePerGram(quote, fx, inputs.currency)}
          fx={fx}
          fxLive={fxLive}
          onUpdate={handleUpdate}
          onSubmit={handleCalculate}
          onReset={handleReset}
        />
        <EstimateCard
          submitted={submitted}
          base={base}
          making={making}
          tax={tax}
          total={total}
          dirty={dirty}
          announcement={announcement}
        />
      </section>

      {showPriceGuide && (
        <PriceGuideSection
          currency={inputs.currency}
          quote={quote}
          fx={fx}
          fxLive={fxLive}
          statusLabel={statusLabel}
        />
      )}
    </>
  )
}
