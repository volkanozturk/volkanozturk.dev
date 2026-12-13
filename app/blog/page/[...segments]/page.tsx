import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DESCRIPTION, WritingList } from '@/components/writing-list'
import { CATEGORY_LABELS } from '@/lib/categories'
import { archivePages } from '@/lib/pagination'
import { getAllPosts } from '@/lib/posts'

type Props = { params: Promise<{ segments: string[] }> }

export function generateStaticParams() {
  return archivePages(getAllPosts()).slice(1).map(({ href }) => ({
    segments: href.slice('/blog/page/'.length, -1).split('/'),
  }))
}

async function resolvePage(params: Props['params']) {
  const { segments } = await params
  const href = '/blog/page/' + segments.join('/') + '/'
  const entry = archivePages(getAllPosts()).find(page => page.href === href)
  if (!entry) notFound()
  return entry
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, page, href } = await resolvePage(params)
  const section = category === 'all' ? 'Writing' : CATEGORY_LABELS[category] + ' · Writing'
  const title = page === 1 ? section : `${section} · Page ${page}`
  return {
    title,
    description: DESCRIPTION,
    alternates: { canonical: href },
    openGraph: { title, description: DESCRIPTION, url: href, type: 'website' },
  }
}

export default async function ArchivePage({ params }: Props) {
  const entry = await resolvePage(params)
  return <WritingList {...entry} />
}
