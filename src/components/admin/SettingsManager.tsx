'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { KeyRound, Save, UserCheck } from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  adminGoldBtnCls,
  adminInputCls,
  adminLabelCls,
  adminPrimaryBtnCls,
  adminTextareaCls,
} from './AdminUiPrimitives'

export default function SettingsManager() {
  const [settings, setSettings] = useState({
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
  })

  const [profile, setProfile] = useState({ name: '', email: '' })
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setSettings((prev) => ({ ...prev, ...d.settings }))
      })
      .catch(() => null)

    fetch('/api/admin/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setProfile({ name: d.user.name || '', email: d.user.email || '' })
      })
      .catch(() => null)
  }, [])

  async function saveSettings(e: FormEvent) {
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
      if (!res.ok) throw new Error(data.error || 'Failed to save settings.')
      setFeedback({ kind: 'success', message: 'Website & SEO settings saved.' })
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSaving(false)
    }
  }

  async function saveProfile(e: FormEvent) {
    e.preventDefault()
    setFeedback(null)
    const res = await fetch('/api/admin/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'profile', ...profile }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setFeedback({ kind: 'error', message: data.error || 'Could not update profile.' })
      return
    }
    setFeedback({ kind: 'success', message: 'Admin profile updated.' })
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault()
    setFeedback(null)
    const res = await fetch('/api/admin/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'password', ...passwords }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setFeedback({ kind: 'error', message: data.error || 'Could not change password.' })
      return
    }
    setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setFeedback({ kind: 'success', message: 'Password updated successfully.' })
  }

  return (
    <>
      <AdminPageHeading
        title="Settings"
        description="Configure brand identity, default SEO metadata, social profile links, verification codes, and admin security."
      />

      {feedback && (
        <FeedbackBanner kind={feedback.kind} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      <div className="space-y-6">
        <form onSubmit={saveSettings}>
          <AdminCard className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <h2 className="text-base font-extrabold text-navy">Website &amp; Default SEO Settings</h2>
              <button type="submit" disabled={saving} className={adminGoldBtnCls}>
                <Save className="size-4" /> {saving ? 'Saving…' : 'Save Settings'}
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={adminLabelCls}>Website Name</label>
                <input
                  value={settings.site_name}
                  onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Contact Email</label>
                <input
                  type="email"
                  value={settings.contact_email}
                  onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Logo URL</label>
                <input
                  value={settings.site_logo_url}
                  onChange={(e) => setSettings({ ...settings, site_logo_url: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Default OG Image</label>
                <input
                  value={settings.default_og_image}
                  onChange={(e) => setSettings({ ...settings, default_og_image: e.target.value })}
                  className={adminInputCls}
                />
              </div>
            </div>

            <div>
              <label className={adminLabelCls}>Default Meta Title</label>
              <input
                value={settings.default_meta_title}
                onChange={(e) => setSettings({ ...settings, default_meta_title: e.target.value })}
                className={adminInputCls}
              />
            </div>
            <div>
              <label className={adminLabelCls}>Default Meta Description</label>
              <textarea
                rows={2}
                value={settings.default_meta_description}
                onChange={(e) =>
                  setSettings({ ...settings, default_meta_description: e.target.value })
                }
                className={adminTextareaCls}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={adminLabelCls}>Google Search Console Code</label>
                <input
                  value={settings.gsc_verification}
                  onChange={(e) => setSettings({ ...settings, gsc_verification: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Bing Verification Code</label>
                <input
                  value={settings.bing_verification}
                  onChange={(e) => setSettings({ ...settings, bing_verification: e.target.value })}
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

            <div className="border-t border-line pt-4">
              <h3 className="mb-3 text-sm font-extrabold text-navy">Social Media Profile Links</h3>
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
            </div>
          </AdminCard>
        </form>

        <div className="grid gap-6 lg:grid-cols-2">
          <AdminCard>
            <h2 className="mb-4 flex items-center gap-2 text-base font-extrabold text-navy">
              <UserCheck className="size-4 text-gold-dark" /> Admin Profile
            </h2>
            <form onSubmit={saveProfile} className="space-y-4">
              <div>
                <label className={adminLabelCls}>Display Name</label>
                <input
                  required
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Email Address</label>
                <input
                  required
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <button type="submit" className={adminPrimaryBtnCls}>
                Update Profile
              </button>
            </form>
          </AdminCard>

          <AdminCard>
            <h2 className="mb-4 flex items-center gap-2 text-base font-extrabold text-navy">
              <KeyRound className="size-4 text-gold-dark" /> Change Password
            </h2>
            <form onSubmit={changePassword} className="space-y-4">
              <div>
                <label className={adminLabelCls}>Current Password</label>
                <input
                  required
                  type="password"
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>New Password (min 8 chars)</label>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Confirm New Password</label>
                <input
                  required
                  type="password"
                  minLength={8}
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                  className={adminInputCls}
                />
              </div>
              <button type="submit" className={adminPrimaryBtnCls}>
                Change Password
              </button>
            </form>
          </AdminCard>
        </div>
      </div>
    </>
  )
}
