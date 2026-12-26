'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Activity,
  ChevronDown,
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
  UserCog,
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

function getHeaderMeta(pathname: string): { title: string; subtitle: string } {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
  if (clean === '/admin') {
    return {
      title: 'Dashboard Overview',
      subtitle: 'Monitor content, SEO health, FAQs, reviews, and recent activity',
    }
  }
  if (clean === '/admin/blogs/new') {
    return {
      title: 'Write New Article',
      subtitle: 'Create and publish a new GoldCalculator blog guide with full SEO',
    }
  }
  if (clean === '/admin/blogs' || clean.startsWith('/admin/blogs/')) {
    return {
      title: 'Blog Articles Management',
      subtitle: 'Search, filter, feature, publish, edit, and organize GoldCalculator articles',
    }
  }
  if (clean.startsWith('/admin/pages')) {
    return {
      title: 'Pages Management',
      subtitle: 'Edit headings, descriptions, and structured content for public pages',
    }
  }
  if (clean.startsWith('/admin/media')) {
    return {
      title: 'Media Library',
      subtitle: 'Upload, organize, and manage reusable website images and alt text',
    }
  }
  if (clean.startsWith('/admin/global-seo')) {
    return {
      title: 'Global Site SEO',
      subtitle: 'Configure site-wide meta defaults, Open Graph tags, and verification codes',
    }
  }
  if (clean.startsWith('/admin/seo')) {
    return {
      title: 'Page-by-Page SEO',
      subtitle: 'Manage meta titles, descriptions, canonicals, and JSON-LD schema markup',
    }
  }
  if (clean.startsWith('/admin/off-page')) {
    return {
      title: 'Off-Page SEO',
      subtitle: 'Track backlinks, referring domains, and link-building outreach notes',
    }
  }
  if (clean.startsWith('/admin/technical-seo')) {
    return {
      title: 'Technical SEO',
      subtitle: 'Manage 301/308 redirects, robots.txt crawl rules, and XML sitemap',
    }
  }
  if (clean.startsWith('/admin/crawl')) {
    return {
      title: 'Site Crawl & Health',
      subtitle: 'Inspect metadata, canonical URLs, headings, and indexability status',
    }
  }
  if (clean.startsWith('/admin/faqs')) {
    return {
      title: 'FAQ Management',
      subtitle: 'Add, edit, reorder, and toggle dynamic FAQ items across the site',
    }
  }
  if (clean.startsWith('/admin/reviews')) {
    return {
      title: 'Reviews Moderation',
      subtitle: 'Approve, reject, feature, edit, and manage admin-only review records',
    }
  }
  if (clean.startsWith('/admin/inquiries')) {
    return {
      title: 'Contact Inquiries',
      subtitle: 'Review, track, and manage messages submitted through the contact form',
    }
  }
  if (clean.startsWith('/admin/activity')) {
    return {
      title: 'Activity Logs',
      subtitle: 'Searchable audit trail of all admin updates and moderation actions',
    }
  }
  if (clean.startsWith('/admin/settings')) {
    return {
      title: 'Admin Settings',
      subtitle: 'Manage website identity, social links, profile, and password security',
    }
  }
  return {
    title: 'GoldCalculator CMS',
    subtitle: 'Manage website content, SEO configuration, and publishing tools',
  }
}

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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement>(null)

  const headerMeta = getHeaderMeta(pathname)
  const initials = (user.name || 'GC')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'GC'

  useEffect(() => {
    setProfileMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!profileMenuOpen) return
    function handleOutsideClick(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false)
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setProfileMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [profileMenuOpen])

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
      setProfileMenuOpen(false)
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
              CMS Admin Suite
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
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-gold-border bg-white/95 px-4 py-2.5 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="grid size-10 shrink-0 place-items-center rounded-lg border border-line text-navy hover:border-gold lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-navy sm:text-[15px]">
                {headerMeta.title}
              </p>
              <p className="hidden truncate text-xs text-muted sm:block">
                {headerMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-gold-border bg-white px-3 text-xs font-bold text-navy transition-colors hover:border-gold hover:bg-gold-tint sm:px-4 sm:text-[13px]"
            >
              <span className="hidden sm:inline">View Live Website</span>
              <span className="sm:hidden">Live Site</span>
              <ExternalLink className="size-3.5 text-navy/80" />
            </Link>

            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={profileMenuOpen}
                className="inline-flex h-11 items-center gap-2.5 rounded-full border border-gold-border bg-white py-1 pl-1.5 pr-2.5 text-left transition-colors hover:border-gold hover:bg-cream/50 sm:pr-3.5"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-deep text-xs font-extrabold text-white uppercase">
                  {initials}
                </span>
                <span className="hidden leading-tight sm:block">
                  <span className="block max-w-[160px] truncate text-xs font-extrabold text-navy">
                    {user.name}
                  </span>
                  <span className="block max-w-[160px] truncate text-[11px] font-medium text-muted">
                    {user.email}
                  </span>
                </span>
                <ChevronDown
                  className={`size-4 shrink-0 text-muted transition-transform ${
                    profileMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account menu"
                  className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-gold-border bg-white shadow-[0_14px_36px_rgba(23,37,84,0.14)]"
                >
                  <div className="border-b border-line px-4 py-3">
                    <p className="truncate text-sm font-extrabold text-navy">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                  <div className="p-1.5">
                    <Link
                      href="/admin/settings/"
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-navy transition-colors hover:bg-cream"
                    >
                      <UserCog className="size-4 text-navy/80" />
                      <span>Profile &amp; Password</span>
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                    >
                      <LogOut className="size-4" />
                      <span>{loggingOut ? 'Signing out…' : 'Sign Out'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1320px]">{children}</div>
        </div>
      </div>
    </div>
  )
}
