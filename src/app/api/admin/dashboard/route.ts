import { NextResponse, type NextRequest } from 'next/server'
import { apiError, requireAdminApi } from '@/lib/admin/auth'
import { getDashboardStats } from '@/lib/admin/queries'

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const stats = await getDashboardStats()
    return NextResponse.json(stats, { headers: { 'X-Robots-Tag': 'noindex, nofollow' } })
  } catch (err) {
    return apiError(err, 'Failed to load dashboard statistics.')
  }
}
