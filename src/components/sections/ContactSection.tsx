'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import { containerClass, inputClass } from '@/lib/styles'
import { Field } from '@/components/common/FormFields'
import Icon from '@/components/common/Icon'

export default function ContactSection() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <section className={`${containerClass} py-12 sm:py-16`}>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="grid content-start gap-4">
          <article className="rounded-2xl border border-line bg-white p-6">
            <span className="grid size-11 place-items-center rounded-xl bg-[#f8efda] text-[#805c17]">
              <Icon name="info" className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-navy">Email Support</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Questions, feedback, or bug reports about the gold calculator? Send us an
              email directly.
            </p>
            <a
              href="mailto:contact@goldscalculator.us.com"
              className="mt-3 inline-flex min-h-10 items-center break-all text-sm font-bold text-[#805c17] hover:underline"
            >
              contact@goldscalculator.us.com
            </a>
          </article>

          <article className="rounded-2xl border border-line bg-white p-6">
            <span className="grid size-11 place-items-center rounded-xl bg-[#f8efda] text-[#805c17]">
              <Icon name="book" className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-navy">Quick Resources</h2>
            <ul className="mt-2 grid gap-1 text-sm text-[#805c17]">
              <li>
                <Link href="/gold-calculator" className="inline-flex min-h-9 items-center font-semibold hover:underline">
                  Open Gold Calculator
                </Link>
              </li>
              <li>
                <Link href="/gold-price-guide" className="inline-flex min-h-9 items-center font-semibold hover:underline">
                  View Live Gold Price Guide
                </Link>
              </li>
              <li>
                <Link href="/how-it-works#faq" className="inline-flex min-h-9 items-center font-semibold hover:underline">
                  Read Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </article>
        </div>

        <div className="rounded-2xl border border-[#e9e5dc] bg-white p-6 shadow-[0_8px_28px_#1725540c] sm:p-8">
          <h2 className="text-[23px] font-bold tracking-[-.04em] text-navy">
            Send a Message
          </h2>
          <p className="mt-1 text-sm text-muted">
            Fill out the form below to draft your inquiry.
          </p>

          {submitted ? (
            <div className="mt-6 rounded-xl border border-[#cfe5d7] bg-[#f2fbf5] p-5 text-sm text-[#1e4d33]">
              <p className="font-bold">Thank you, {name || 'there'}!</p>
              <p className="mt-1 leading-relaxed">
                This static form preview has captured your message locally. For direct
                replies, please email{' '}
                <a
                  href={`mailto:contact@goldscalculator.us.com?subject=${encodeURIComponent(
                    `Inquiry from ${name || 'Website Visitor'}`
                  )}&body=${encodeURIComponent(message)}`}
                  className="font-bold underline"
                >
                  contact@goldscalculator.us.com
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  setName('')
                  setEmail('')
                  setMessage('')
                  setSubmitted(false)
                }}
                className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-navy px-4 text-sm font-semibold text-white hover:bg-[#1f326b]"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
              <Field title="Your name">
                <input
                  required
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field title="Email address">
                <input
                  required
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field title="Message">
                <textarea
                  required
                  rows={5}
                  placeholder="How can we help?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full min-w-0 rounded-lg border border-[#dcdfe6] bg-[#fcfcfe] px-3.5 py-3 text-sm font-medium text-navy focus:border-[#9a701e]"
                />
              </Field>
              <button
                type="submit"
                className="inline-flex min-h-[49px] w-full items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2 font-bold text-[#241c0b] hover:bg-[#e4b951]"
              >
                Submit Message <Icon name="arrow" className="size-[18px]" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
