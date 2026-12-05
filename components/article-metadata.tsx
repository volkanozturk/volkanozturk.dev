import { CategoryBadge } from '@/components/category-badge'
import type { Category } from '@/lib/categories'
import { formatDate } from '@/lib/utils'

export function ArticleMetadata({ category, date, minutes }: {
  category: Category
  date?: string
  minutes: number
}) {
  return (
    <div className="article-meta">
      <CategoryBadge category={category} />
      {date && (
        <>
          <span className="meta-sep" aria-hidden>·</span>
          <time dateTime={date}>{formatDate(date, 'd MMM yyyy')}</time>
        </>
      )}
      <span className="meta-sep" aria-hidden>·</span>
      <span className="meta-reading">{minutes} min read</span>
    </div>
  )
}
