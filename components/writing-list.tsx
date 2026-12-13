import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CategoryFilterBar } from '@/components/category-filter'
import { PostCardList } from '@/components/post-card'
import { PageHeader } from '@/components/page-header'
import { type CategoryFilter } from '@/lib/categories'
import { archiveHref, pageNumbers } from '@/lib/pagination'
import { toWritingPost } from '@/lib/writing'
import type { Post } from '@/lib/posts'

export const DESCRIPTION =
  'Software engineering, everyday notes, and things I find worth writing about.'

type Position = { category: CategoryFilter; page: number; total: number }

function Pagination({ category, page, total }: Position) {
  if (total <= 1) return null
  const href = (n: number) => archiveHref(category, n) + '#writing-list'
  const previous = <><ChevronLeft aria-hidden />Previous</>
  const next = <>Next<ChevronRight aria-hidden /></>
  return (
    <nav className="writing-pagination" aria-label="Writing pages">
      {page > 1 ? <Link rel="prev" href={href(page - 1)}>{previous}</Link>
        : <span aria-disabled="true">{previous}</span>}
      <div>
        {pageNumbers(page, total).map((n, i) => {
          if (n === 'gap') return <span key={i + '-gap'} aria-hidden>…</span>
          return n === page
            ? <span key={n} aria-current="page" aria-label={`Page ${n}`}>{n}</span>
            : <Link key={n} href={href(n)} aria-label={`Page ${n}`}>{n}</Link>
        })}
      </div>
      {page < total ? <Link rel="next" href={href(page + 1)}>{next}</Link>
        : <span aria-disabled="true">{next}</span>}
    </nav>
  )
}

export function WritingList({ posts, ...position }: Position & { posts: Post[] }) {
  return (
    <div className="page-stack">
      <PageHeader title="Writing" description={DESCRIPTION} />
      {posts.length === 0 && position.category === 'all' ? (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Nothing here yet. I&rsquo;m working on the first few pieces.
        </p>
      ) : (
        <div className="archive-stack" id="writing-list" tabIndex={-1}>
          <CategoryFilterBar active={position.category} />
          {posts.length ? <PostCardList posts={posts.map(toWritingPost)} showTags /> : (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Nothing in this category yet.
            </p>
          )}
          <Pagination {...position} />
        </div>
      )}
    </div>
  )
}
