import Link from 'next/link'
import { CATEGORIES, CATEGORY_LABELS, type CategoryFilter } from '@/lib/categories'
import { filterHref } from '@/lib/pagination'
import { cn } from '@/lib/utils'

export function CategoryFilterBar({ active }: { active: CategoryFilter }) {
  return (
    <nav aria-label="Filter by category" className="category-filter flex flex-wrap gap-2">
      {(['all', ...CATEGORIES] as const).map(key => (
        <Link
          key={key}
          href={filterHref(active, key)}
          prefetch={false}
          aria-current={active === key ? 'true' : undefined}
          title={active === key && key !== 'all' ? 'Show all posts' : undefined}
          className={cn('category-filter-button', active === key && 'category-filter-button--active')}
        >
          {key === 'all' ? 'All' : CATEGORY_LABELS[key]}
        </Link>
      ))}
    </nav>
  )
}
