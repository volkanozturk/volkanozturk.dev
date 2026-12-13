import { CATEGORIES, type Category, type CategoryFilter } from './categories'

export const PAGE_SIZE = 10

export function archiveHref(category: CategoryFilter, page = 1): string {
  if (category === 'all' && page === 1) return '/blog/'
  const prefix = category === 'all' ? '' : category + '/'
  return '/blog/page/' + prefix + (page === 1 ? '' : page + '/')
}

export function filterHref(active: CategoryFilter, choice: CategoryFilter) {
  return archiveHref(active === choice ? 'all' : choice)
}

// The loader already supplies newest-first published posts. Partition only after
// filtering so categories have independent page counts and stable ordering.
export function archivePages<T extends { category: Category }>(posts: T[]) {
  return (['all', ...CATEGORIES] as const).flatMap(category => {
    const matches = category === 'all' ? posts : posts.filter(post => post.category === category)
    const total = Math.max(1, Math.ceil(matches.length / PAGE_SIZE))
    return Array.from({ length: total }, (_, index) => {
      const page = index + 1
      return {
        category,
        page,
        total,
        href: archiveHref(category, page),
        posts: matches.slice(index * PAGE_SIZE, page * PAGE_SIZE),
      }
    })
  })
}

// Keep the first, last and neighbouring pages available on long archives.
export function pageNumbers(page: number, total: number) {
  const tokens: (number | 'gap')[] = []
  for (let n = 1; n <= total; n++) {
    if (total <= 5 || n === 1 || n === total || Math.abs(n - page) <= 1) tokens.push(n)
    else if (tokens.at(-1) !== 'gap') tokens.push('gap')
  }
  return tokens
}
