import { CATEGORY_LABELS, type Category } from '@/lib/categories'

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className={`category-label category-label--${category}`}>
      <span className="category-dot" aria-hidden />
      {CATEGORY_LABELS[category] ?? category}
    </span>
  )
}
