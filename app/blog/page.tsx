import type { Metadata } from 'next'
import { getAllPosts } from '@/lib/posts'
import { archivePages } from '@/lib/pagination'
import { DESCRIPTION, WritingList } from '@/components/writing-list'

export const metadata: Metadata = {
  title: 'Writing',
  description: DESCRIPTION,
  alternates: { canonical: '/blog' },
  openGraph: { title: 'Writing', description: DESCRIPTION, url: '/blog', type: 'website' },
}

export default function BlogPage() {
  const [first] = archivePages(getAllPosts())
  return <WritingList {...first} />
}
