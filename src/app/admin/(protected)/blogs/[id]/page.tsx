import { notFound } from 'next/navigation'
import BlogEditor from '@/components/admin/BlogEditor'

export default async function AdminEditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const id = Number((await params).id)
  if (!Number.isInteger(id) || id <= 0) notFound()
  return <BlogEditor blogId={id} />
}
