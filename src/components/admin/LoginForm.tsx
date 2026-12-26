'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react'
import { adminGoldBtnCls, adminInputCls, adminLabelCls } from './AdminUiPrimitives'

export default function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Invalid credentials.')
        return
      }
      router.push('/admin/')
      router.refresh()
    } catch {
      setError('Network error while signing in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-deep px-4 py-12">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 -right-32 size-96 rounded-full bg-gold/15 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 size-96 rounded-full bg-gold/10 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-gold-border/80 bg-white shadow-[0_24px_70px_rgba(0,0,0,0.42)]">
        <div className="border-b border-gold-border bg-cream px-7 py-6 text-center">
          <div className="mx-auto grid size-14 place-items-center overflow-hidden rounded-2xl border border-gold-border bg-white p-1.5 shadow-sm">
            <img src="/logo.webp" alt="GoldCalculator" width={52} height={52} className="size-full object-contain" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold tracking-tight text-navy">
            Admin Panel Sign In
          </h1>
          <p className="mt-1 text-xs font-medium text-muted">
            GoldCalculator.us.com · Secure CMS &amp; SEO Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-7">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className={adminLabelCls}>
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email"
              className={adminInputCls}
            />
          </div>

          <div>
            <label htmlFor="admin-password" className={adminLabelCls}>
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className={`${adminInputCls} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted hover:text-navy"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`${adminGoldBtnCls} min-h-11 w-full`}
          >
            <Lock className="size-4" />
            {loading ? 'Signing in…' : 'Sign In to Dashboard'}
          </button>

          <div className="flex items-center justify-between pt-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-gold-dark" />
              Protected session
            </span>
            <Link href="/" className="font-semibold text-navy hover:text-gold-dark hover:underline">
              ← Back to website
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
