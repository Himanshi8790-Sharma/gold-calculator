'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import {
  Activity,
  ExternalLink,
  FilePlus2,
  FileText,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Radar,
  SearchCheck,
  Settings,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react'
import type { AdminUser } from '@/lib/admin/auth'

const navItems = [
  { label: 'Dashboard', href: '/admin/', icon: LayoutDashboard },
  { label: 'Blog Articles', href: '/admin/blogs/', icon: Newspaper },
  { label: 'Write New Article', href: '/admin/blogs/new/', icon: FilePlus2 },
  { label: 'Pages Management', href: '/admin/pages/', icon: FileText },
  { label: 'Media Library', href: '/admin/media/', icon: ImageIcon },
  { label: 'Global Site SEO', href: '/admin/global-seo/', icon: Globe },
  { label: 'Page-by-Page SEO', href: '/admin/seo/', icon: SearchCheck },
  { label: 'Off-Page SEO', href: '/admin/off-page/', icon: Link2 },
  { label: 'Technical SEO', href: '/admin/technical-seo/', icon: SlidersHorizontal },
  { label: 'Site Crawl & Health', href: '/admin/crawl/', icon: Radar },
  { label: 'FAQ Management', href: '/admin/faqs/', icon: HelpCircle },
  { label: 'Reviews Moderation', href: '/admin/reviews/', icon: Star },
  { label: 'Contact Inquiries', href: '/admin/inquiries/', icon: Mail },
  { label: 'Activity Logs', href: '/admin/activity/', icon: Activity },
  { label: 'Admin Settings', href: '/admin/settings/', icon: Settings },
] as const

export default function AdminShell({
  user,
  children,
}: {
  user: AdminUser
  children: ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const isActive = (href: string) => {
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
    const cleanHref = href.replace(/\/+$/, '')
    if (cleanHref === '/admin') return cleanPath === '/admin'
    if (cleanHref === '/admin/blogs') {
      return cleanPath === '/admin/blogs' || (cleanPath.startsWith('/admin/blogs/') && !cleanPath.startsWith('/admin/blogs/new'))
    }
    return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`)
  }

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' })
      router.push('/admin/login/')
      router.refresh()
    } finally {
      setLoggingOut(false)
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-deep text-white">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-navy-border px-5">
        <Link
          href="/admin/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5"
        >
          <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-white p-0.5">
            <img src="/logo.webp" alt="Logo" width={36} height={36} className="size-full object-contain" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-extrabold tracking-tight text-white">GoldCalculator</p>
            <p className="text-[10px] font-bold tracking-[0.12em] text-gold-light uppercase">
              Admin CMS
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-[#b9c6df] hover:bg-navy-surface hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="size-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = isActive(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-gold text-navy-deep shadow-[0_6px_16px_rgba(212,168,67,0.28)]'
                  : 'text-[#d4deee] hover:bg-navy-surface hover:text-white'
              }`}
            >
              <Icon className="size-[18px] shrink-0" />
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer shortcuts */}
      <div className="border-t border-navy-border p-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-xs font-semibold text-[#b9c6df] transition-colors hover:bg-navy-surface hover:text-gold-light"
        >
          <Globe className="size-4 shrink-0" />
          <span>View Public Website</span>
          <ExternalLink className="ml-auto size-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-1 flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold text-[#fca5a5] transition-colors hover:bg-red-950/50 disabled:opacity-60"
        >
          <LogOut className="size-4 shrink-0" />
          <span>{loggingOut ? 'Signing out…' : 'Sign Out'}</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-deep/60 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-gold-border bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="grid size-10 place-items-center rounded-lg border border-line text-navy hover:border-gold lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <p className="text-xs font-bold tracking-[0.08em] text-gold-dark uppercase sm:text-xs">
              GoldCalculator CMS
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-navy">{user.name}</p>
              <p className="text-[11px] text-muted">{user.email}</p>
            </div>
            <span className="grid size-9 place-items-center rounded-full border border-gold-border bg-gold-soft text-xs font-extrabold text-gold-dark uppercase">
              {user.name.slice(0, 2)}
            </span>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1320px]">{children}</div>
        </div>
      </div>
    </div>
  )
}
