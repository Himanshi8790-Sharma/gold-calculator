'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Globe, Image as ImageIcon, Save, Search, Share2 } from 'lucide-react'
import MediaPickerModal from './MediaPickerModal'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  adminGoldBtnCls,
  adminInputCls,
  adminLabelCls,
  adminSecondaryBtnCls,
  adminTextareaCls,
} from './AdminUiPrimitives'

interface GlobalSeoSettings {
  site_name: string
  site_tagline: string
  site_logo_url: string
  site_favicon_url: string
  contact_email: string
  default_meta_title: string
  default_meta_description: string
  default_og_image: string
  default_robots_index: boolean
  default_robots_follow: boolean
  sitemap_auto_update: boolean
  gsc_verification: string
  bing_verification: string
  ga4_measurement_id: string
  social_links: {
    facebook: string
    twitter: string
    instagram: string
    linkedin: string
    youtube: string
    pinterest: string
  }
}

const DEFAULT_SETTINGS: GlobalSeoSettings = {
  site_name: 'GoldCalculator.us.com',
  site_tagline: '',
  site_logo_url: '/logo.webp',
  site_favicon_url: '/favicon.ico',
  contact_email: '',
  default_meta_title: '',
  default_meta_description: '',
  default_og_image: '/gold-bullion.webp',
  default_robots_index: true,
  default_robots_follow: true,
  sitemap_auto_update: true,
  gsc_verification: '',
  bing_verification: '',
  ga4_measurement_id: '',
  social_links: {
    facebook: '',
    twitter: '',
    instagram: '',
    linkedin: '',
    youtube: '',
    pinterest: '',
  },
}

function charMeterTone(len: number, idealMax: number): string {
  if (len === 0) return 'text-muted'
  if (len <= idealMax) return 'text-emerald-700'
  return 'text-amber-700'
}

export default function GlobalSeoManager() {
  const [settings, setSettings] = useState<GlobalSeoSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [mediaOpen, setMediaOpen] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(
    null,
  )

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setSettings({
            ...DEFAULT_SETTINGS,
            ...d.settings,
            social_links: {
              ...DEFAULT_SETTINGS.social_links,
              ...(d.settings.social_links || {}),
            },
          })
        }
      })
      .catch(() =>
        setFeedback({ kind: 'error', message: 'Failed to load global SEO configuration.' }),
      )
      .finally(() => setLoading(false))
  }, [])

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to save global SEO settings.')
      setFeedback({ kind: 'success', message: 'Global Site SEO settings saved successfully.' })
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSaving(false)
    }
  }

  const previewTitle = settings.default_meta_title || settings.site_name || 'GoldCalculator.us.com'
  const previewDesc =
    settings.default_meta_description ||
    'Calculate live US gold value by weight, karat purity, and spot price.'

  return (
    <>
      <AdminPageHeading
        title="Global Site SEO"
        description="Manage site-wide default meta tags, Open Graph social previews, robots directives, verification codes, and social profiles."
        actions={
          <button
            type="submit"
            form="global-seo-form"
            disabled={saving || loading}
            className={adminGoldBtnCls}
          >
            <Save className="size-4" />
            {saving ? 'Saving…' : 'Save Global SEO'}
          </button>
        }
      />

      {feedback && (
        <FeedbackBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {loading ? (
        <AdminCard>
          <p className="py-10 text-center text-sm text-muted">Loading global SEO settings…</p>
        </AdminCard>
      ) : (
        <form id="global-seo-form" onSubmit={handleSave} className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
            {/* Main Meta Defaults */}
            <AdminCard className="space-y-5">
              <div className="flex items-center gap-2 border-b border-line pb-3">
                <Globe className="size-4 text-gold-dark" />
                <h2 className="text-base font-extrabold text-navy">Site-Wide Meta Defaults</h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={adminLabelCls}>Website Name</label>
                  <input
                    required
                    value={settings.site_name}
                    onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
                    className={adminInputCls}
                  />
                </div>
                <div>
                  <label className={adminLabelCls}>Site Tagline</label>
                  <input
                    value={settings.site_tagline}
                    onChange={(e) => setSettings({ ...settings, site_tagline: e.target.value })}
                    placeholder="Free US Live Gold Value Calculator"
                    className={adminInputCls}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="text-xs font-bold tracking-[0.04em] text-navy uppercase">
                    Default Meta Title
                  </label>
                  <span
                    className={`text-[11px] font-bold tabular-nums ${charMeterTone(settings.default_meta_title.length, 60)}`}
                  >
                    {settings.default_meta_title.length} / 60
                  </span>
                </div>
                <input
                  value={settings.default_meta_title}
                  onChange={(e) => setSettings({ ...settings, default_meta_title: e.target.value })}
                  placeholder="Gold Calculator USA | Live Gold Value by Weight & Karat"
                  className={adminInputCls}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="text-xs font-bold tracking-[0.04em] text-navy uppercase">
                    Default Meta Description
                  </label>
                  <span
                    className={`text-[11px] font-bold tabular-nums ${charMeterTone(settings.default_meta_description.length, 160)}`}
                  >
                    {settings.default_meta_description.length} / 160
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={settings.default_meta_description}
                  onChange={(e) =>
                    setSettings({ ...settings, default_meta_description: e.target.value })
                  }
                  placeholder="Default fallback description used when a page does not specify its own."
                  className={adminTextareaCls}
                />
              </div>

              <div>
                <label className={adminLabelCls}>Default Open Graph / Social Share Image</label>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={settings.default_og_image}
                    onChange={(e) => setSettings({ ...settings, default_og_image: e.target.value })}
                    placeholder="/gold-bullion.webp"
                    className={`${adminInputCls} flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() => setMediaOpen(true)}
                    className={adminSecondaryBtnCls}
                  >
                    <ImageIcon className="size-4 text-gold-dark" />
                    Choose
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 rounded-xl border border-line bg-cream/50 px-4 py-3">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={settings.default_robots_index}
                    onChange={(e) =>
                      setSettings({ ...settings, default_robots_index: e.target.checked })
                    }
                    className="size-4 accent-gold-dark"
                  />
                  Default Robots: <code>index</code>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={settings.default_robots_follow}
                    onChange={(e) =>
                      setSettings({ ...settings, default_robots_follow: e.target.checked })
                    }
                    className="size-4 accent-gold-dark"
                  />
                  Default Robots: <code>follow</code>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={settings.sitemap_auto_update}
                    onChange={(e) =>
                      setSettings({ ...settings, sitemap_auto_update: e.target.checked })
                    }
                    className="size-4 accent-gold-dark"
                  />
                  Auto-update XML Sitemap
                </label>
              </div>
            </AdminCard>

            {/* Live Previews */}
            <div className="space-y-6">
              <AdminCard>
                <div className="mb-3 flex items-center gap-2">
                  <Search className="size-4 text-gold-dark" />
                  <h2 className="text-sm font-extrabold text-navy">Google Search Preview</h2>
                </div>
                <div className="rounded-xl border border-line bg-white p-4">
                  <p className="truncate text-xs text-[#202124]">https://goldscalculator.us.com/</p>
                  <p className="mt-1 line-clamp-1 text-base font-medium text-[#1a0dab]">
                    {previewTitle}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4d5156]">
                    {previewDesc}
                  </p>
                </div>
              </AdminCard>

              <AdminCard>
                <div className="mb-3 flex items-center gap-2">
                  <Share2 className="size-4 text-gold-dark" />
                  <h2 className="text-sm font-extrabold text-navy">Social Share Card Preview</h2>
                </div>
                <div className="overflow-hidden rounded-xl border border-line bg-cream/40">
                  {settings.default_og_image && (
                    <div className="aspect-[1.91/1] w-full overflow-hidden bg-navy-deep/10">
                      <img
                        src={settings.default_og_image}
                        alt="Default OG preview"
                        className="size-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-3.5">
                    <p className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                      goldscalculator.us.com
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-sm font-extrabold text-navy">
                      {previewTitle}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted">{previewDesc}</p>
                  </div>
                </div>
              </AdminCard>
            </div>
          </div>

          {/* Search Engine Verification & Analytics */}
          <AdminCard className="space-y-4">
            <h2 className="border-b border-line pb-3 text-base font-extrabold text-navy">
              Webmaster Verification &amp; Analytics
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className={adminLabelCls}>Google Search Console Code</label>
                <input
                  value={settings.gsc_verification}
                  onChange={(e) => setSettings({ ...settings, gsc_verification: e.target.value })}
                  placeholder="google-site-verification token"
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Bing Webmaster Code</label>
                <input
                  value={settings.bing_verification}
                  onChange={(e) => setSettings({ ...settings, bing_verification: e.target.value })}
                  placeholder="msvalidate.01 token"
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>GA4 Measurement ID</label>
                <input
                  value={settings.ga4_measurement_id}
                  onChange={(e) => setSettings({ ...settings, ga4_measurement_id: e.target.value })}
                  placeholder="G-XXXXXXXXXX"
                  className={adminInputCls}
                />
              </div>
            </div>
          </AdminCard>

          {/* Social Profiles */}
          <AdminCard className="space-y-4">
            <h2 className="border-b border-line pb-3 text-base font-extrabold text-navy">
              Organization Social Profiles (sameAs / Schema)
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(['facebook', 'twitter', 'instagram', 'linkedin', 'youtube', 'pinterest'] as const).map(
                (platform) => (
                  <div key={platform}>
                    <label className={adminLabelCls}>{platform}</label>
                    <input
                      value={settings.social_links[platform] || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          social_links: { ...settings.social_links, [platform]: e.target.value },
                        })
                      }
                      placeholder={`https://${platform}.com/...`}
                      className={adminInputCls}
                    />
                  </div>
                ),
              )}
            </div>
          </AdminCard>
        </form>
      )}

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(item) => setSettings((prev) => ({ ...prev, default_og_image: item.url }))}
      />
    </>
  )
}
