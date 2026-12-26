import { redirect } from 'next/navigation'
import LoginForm from '@/components/admin/LoginForm'
import { getServerAdminSession } from '@/lib/admin/auth'

export const dynamic = 'force-dynamic'

export default async function AdminLoginPage() {
  const session = await getServerAdminSession()
  if (session) redirect('/admin/')
  return <LoginForm />
}
