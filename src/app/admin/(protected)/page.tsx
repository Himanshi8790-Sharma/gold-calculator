import Link from 'next/link'
import {
  Activity,
  ArrowRight,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Link2,
  Mail,
  Newspaper,
  Plus,
  SearchCheck,
  Star,
} from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  StatusBadge,
  adminGoldBtnCls,
  adminSecondaryBtnCls,
} from '@/components/admin/AdminUiPrimitives'
import { getDashboardStats } from '@/lib/admin/queries'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  let stats = null
  let dbError: string | null = null

  try {
    stats = await getDashboardStats()
  } catch (err) {
    dbError =
      err instanceof Error
        ? err.message.replace(/mysql2?:\/\/[^\s'"]+/gi, 'mysql://[redacted]')
        : 'Unable to load dashboard stats from MySQL.'
  }

  return (
    <>
      <AdminPageHeading
        title="Welcome to GoldCalculator Admin"
        description="Manage blog publications, dynamic FAQs, reviews moderation, site crawl health, redirects, and full SEO metadata."
        actions={
          <>
            <Link href="/admin/global-seo/" className={adminSecondaryBtnCls}>
              <SearchCheck className="size-4 text-gold-dark" />
              Global Site SEO
            </Link>
            <Link href="/admin/blogs/new/" className={adminGoldBtnCls}>
              <Plus className="size-4" />
              Write New Article
            </Link>
          </>
        }
      />

      {dbError && (
        <AdminCard className="mb-6 border-amber-200 bg-amber-50">
          <p className="text-sm font-bold text-amber-900">Database Setup Required</p>
          <p className="mt-1 text-xs text-amber-800">
            {dbError} Run <code>npm run db:migrate</code> and <code>npm run db:seed</code> once
            MySQL is connected.
          </p>
        </AdminCard>
      )}

      {stats && (
        <>
          {/* Primary 6 KPI Cards matching Admin Reference Layout */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              {
                label: 'Published Articles',
                value: stats.publishedBlogs,
                meta: `${stats.draftBlogs} draft · ${stats.scheduledBlogs} scheduled`,
                icon: Newspaper,
                href: '/admin/blogs/',
                tone: 'bg-emerald-50 text-emerald-700',
              },
              {
                label: 'SEO Configured Pages',
                value: stats.seoCompleteCount,
                meta: `${stats.totalSeoRecords} total pages & schema settings`,
                icon: FileText,
                href: '/admin/seo/',
                tone: 'bg-sky-50 text-sky-700',
              },
              {
                label: 'Live FAQs',
                value: stats.totalFaqs,
                meta: 'Dynamic accordion & FAQ schema',
                icon: HelpCircle,
                href: '/admin/faqs/',
                tone: 'bg-teal-50 text-teal-700',
              },
              {
                label: 'Reviews & Testimonials',
                value: stats.totalReviews,
                meta: `${stats.pendingReviews} pending moderation`,
                icon: Star,
                href: '/admin/reviews/',
                tone: 'bg-amber-50 text-amber-700',
              },
              {
                label: 'Contact Inquiries',
                value: stats.totalInquiries,
                meta: `${stats.unreadInquiries} unread messages`,
                icon: Mail,
                href: '/admin/inquiries/',
                tone: 'bg-rose-50 text-rose-700',
              },
              {
                label: 'Media Assets',
                value: stats.totalMedia,
                meta: 'Curated & uploaded images',
                icon: ImageIcon,
                href: '/admin/media/',
                tone: 'bg-gold-soft text-gold-dark',
              },
            ].map(({ label, value, meta, icon: Icon, href, tone }) => (
              <Link
                key={label}
                href={href}
                className="group rounded-2xl border border-gold-border bg-white p-5 shadow-[0_6px_20px_rgba(23,37,84,0.04)] transition-all hover:-translate-y-0.5 hover:border-gold"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
                      {label}
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-navy tabular-nums">{value}</p>
                  </div>
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-xl transition-colors ${tone} group-hover:bg-navy group-hover:text-gold-light`}
                  >
                    <Icon className="size-5" />
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-muted">{meta}</p>
                  <ArrowRight className="size-3.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-gold-dark" />
                </div>
              </Link>
            ))}
          </div>

          {/* Secondary SEO Coverage & Backlink Profile Strip */}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <AdminCard>
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold tracking-[0.06em] text-muted uppercase">
                  On-Page SEO Coverage
                </p>
                <SearchCheck className="size-4 text-gold-dark" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-navy tabular-nums">
                {stats.seoCompleteCount} / {stats.totalSeoRecords}{' '}
                <span className="text-sm font-semibold text-muted">
                  ({stats.totalBlogs} total blogs · {stats.totalCategories} categories)
                </span>
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-cream">
                <div
                  className="h-full rounded-full bg-gold transition-all"
                  style={{
                    width: `${stats.totalSeoRecords > 0 ? Math.round((stats.seoCompleteCount / stats.totalSeoRecords) * 100) : 0}%`,
                  }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-4">
                <Link
                  href="/admin/seo/"
                  className="inline-flex items-center gap-1 text-xs font-bold text-gold-dark hover:underline"
                >
                  Optimize pages <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  href="/admin/technical-seo/"
                  className="inline-flex items-center gap-1 text-xs font-bold text-navy hover:text-gold-dark hover:underline"
                >
                  Redirects &amp; sitemap <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </AdminCard>

            <AdminCard>
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold tracking-[0.06em] text-muted uppercase">
                  Backlink Profile (Off-Page SEO)
                </p>
                <Link2 className="size-4 text-gold-dark" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-navy tabular-nums">
                {stats.activeBacklinks}{' '}
                <span className="text-sm font-semibold text-muted">
                  / {stats.totalBacklinks} tracked
                </span>
              </p>
              <p className="mt-2 text-xs text-muted">
                Active referring backlinks and outreach activities tracked in Off-Page SEO.
              </p>
              <Link
                href="/admin/off-page/"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-gold-dark hover:underline"
              >
                Manage backlinks <ArrowRight className="size-3.5" />
              </Link>
            </AdminCard>
          </div>

          {/* Recent Blogs & Recent Admin Activity */}
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <AdminCard>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-navy">Recent Blog Updates</h2>
                <Link
                  href="/admin/blogs/"
                  className="inline-flex items-center gap-1 text-xs font-bold text-gold-dark hover:underline"
                >
                  View all <ArrowRight className="size-3.5" />
                </Link>
              </div>
              {stats.recentBlogs.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted">No blog posts yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[460px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-line text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
                        <th className="pb-2.5 pr-3">Title</th>
                        <th className="pb-2.5 pr-3">Category</th>
                        <th className="pb-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {stats.recentBlogs.map((blog) => (
                        <tr key={blog.id} className="hover:bg-cream/50">
                          <td className="py-3 pr-3 font-semibold text-navy">
                            <Link
                              href={`/admin/blogs/${blog.id}/`}
                              className="hover:text-gold-dark hover:underline"
                            >
                              {blog.title}
                            </Link>
                          </td>
                          <td className="py-3 pr-3 text-xs text-muted">
                            {blog.categoryName || 'Uncategorized'}
                          </td>
                          <td className="py-3">
                            <StatusBadge status={blog.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </AdminCard>

            <AdminCard>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-navy">Recent Admin Activity</h2>
                <Link
                  href="/admin/activity/"
                  className="inline-flex items-center gap-1 text-xs font-bold text-gold-dark hover:underline"
                >
                  Audit log <ArrowRight className="size-3.5" />
                </Link>
              </div>
              {stats.recentActivity.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted">No recent activity logged.</p>
              ) : (
                <ul className="space-y-3">
                  {stats.recentActivity.map((act) => (
                    <li
                      key={act.id}
                      className="flex items-start gap-2.5 rounded-xl border border-line/80 bg-cream/40 px-3.5 py-2.5 text-xs"
                    >
                      <Activity className="mt-0.5 size-3.5 shrink-0 text-gold-dark" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-[10px] font-bold tracking-wide text-navy uppercase">
                            {act.action}
                          </span>
                          <span className="shrink-0 text-[10px] text-muted tabular-nums">
                            {new Date(act.createdAt).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="mt-0.5 font-medium text-muted">{act.summary}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </AdminCard>
          </div>
        </>
      )}
    </>
  )
}
