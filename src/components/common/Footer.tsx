import Link from 'next/link'
import { footerLinks } from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import Brand from './Brand'

export default function Footer() {
  return (
    <footer className="bg-[#0b1531] text-white">
      <div
        className={`${containerClass} grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]`}
      >
        <div>
          <Brand dark />
          <p className="mt-4 max-w-[320px] text-sm leading-relaxed text-[#d4deee]">
            A free, easy-to-use tool for estimating the value of gold jewelry, coins, and
            bullion using live market rates.
          </p>
          <a
            className="mt-4 inline-flex min-h-10 max-w-full items-center break-all text-sm font-medium text-[#efca75] hover:underline"
            href="mailto:contact@goldscalculator.us.com"
          >
            contact@goldscalculator.us.com
          </a>
        </div>

        <div>
          <h2 className="text-xs font-bold tracking-[.12em] text-[#efca75] uppercase">
            Tools &amp; Pages
          </h2>
          <ul className="mt-3 grid gap-1 text-sm text-[#d4deee]">
            {footerLinks.tools.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex min-h-9 items-center transition-colors hover:text-white hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold tracking-[.12em] text-[#efca75] uppercase">
            Company
          </h2>
          <ul className="mt-3 grid gap-1 text-sm text-[#d4deee]">
            {footerLinks.company.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex min-h-9 items-center transition-colors hover:text-white hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-bold tracking-[.12em] text-[#efca75] uppercase">
            Legal
          </h2>
          <ul className="mt-3 grid gap-1 text-sm text-[#d4deee]">
            {footerLinks.legal.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex min-h-9 items-center transition-colors hover:text-white hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-[#263352]">
        <div
          className={`${containerClass} flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-[#b9c6df]`}
        >
          <p>© {new Date().getFullYear()} GoldsCalculator.us.com. All rights reserved.</p>
          <p>
            Market data from{' '}
            <a
              href="https://gold-api.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#efca75] underline underline-offset-2"
            >
              Gold API
            </a>{' '}
            &amp;{' '}
            <a
              href="https://frankfurter.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#efca75] underline underline-offset-2"
            >
              Frankfurter
            </a>
            . Informational only, not financial advice.
          </p>
        </div>
      </div>
    </footer>
  )
}
