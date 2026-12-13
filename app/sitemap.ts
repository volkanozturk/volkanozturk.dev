import type { MetadataRoute } from 'next'
import { archivePages } from '@/lib/pagination'
import { getAllPosts } from '@/lib/posts'
import { getAllBooks } from '@/lib/books'
import { SITE_URL } from '@/lib/site'

// `output: 'export'` requires this route to opt into static rendering
// explicitly, or the build fails (see vercel/next.js#68667).
export const dynamic = 'force-static'

/** Canonical English URLs only — the site has no other language. */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ['', '/blog', '/journey', '/projects', '/books', '/about'].map((path) => ({
    url: `${SITE_URL}${path}/`,
    lastModified: new Date(),
  }))

  const published = getAllPosts()
  const archives = archivePages(published).slice(1)
    .filter(entry => entry.posts.length > 0)
    .map(entry => ({ url: SITE_URL + entry.href }))
  const posts = published.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}/`,
    lastModified: new Date(post.publishedDate),
  }))

  const books = getAllBooks().map((book) => ({
    url: `${SITE_URL}/books/${book.slug}/`,
  }))

  return [...staticPages, ...archives, ...posts, ...books]
}
