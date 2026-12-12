import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import { getPostBySlug, getAllPostSlugs } from '@/lib/posts'
import { Markdown } from '@/components/markdown'
import { ArticleMetadata } from '@/components/article-metadata'
import { TagList } from '@/components/tag-list'
import { isImageThumbnail } from '@/components/post-thumbnails'
import { cn, readingTime } from '@/lib/utils'

/**
 * `output: 'export'` rejects a dynamic route with zero params, so if every post
 * is a draft we emit a single placeholder. That page calls `notFound()` below
 * and is exported as a 404.
 */
const PLACEHOLDER_SLUG = 'not-found'

/** Intrinsic size of the wide `cover` files: 16:9, exported at 1280x720. */
const COVER_WIDTH = 1280
const COVER_HEIGHT = 720

/**
 * The article's opening image: the post's own wide `cover`, and nothing else.
 *
 * The square `thumbnail` belongs to the listings and is never reused here, so
 * a post without a cover opens straight into its text. The frontmatter is the
 * only source: nothing is added to the Markdown.
 *
 * The cover is held to the text column so it opens the piece without becoming
 * a banner, and `w-full h-auto` scales it on its own ratio rather than cropping
 * or stretching it. The explicit width/height give the browser that ratio up
 * front, so nothing shifts while it loads.
 */
function PostCover({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="mx-auto w-full overflow-hidden rounded-[10px] border border-border max-w-[640px]">
      <Image
        src={src}
        alt={alt}
        width={COVER_WIDTH}
        height={COVER_HEIGHT}
        className="h-auto w-full"
        // Above the fold on every article, so it is preloaded and eagerly
        // fetched rather than lazily. Only this one: the home and Writing
        // thumbnails sit further down their lists and stay lazy.
        priority
      />
    </div>
  )
}

export function generateStaticParams() {
  const slugs = getAllPostSlugs()
  return (slugs.length > 0 ? slugs : [PLACEHOLDER_SLUG]).map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) return { title: 'Post not found' }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: `/blog/${slug}`,
      type: 'article',
      publishedTime: post.publishedDate,
      section: post.category,
      tags: post.tags,
    },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) notFound()

  const { title, excerpt, publishedDate, tags, category, body, cover, coverAlt } = post

  // Only a dedicated cover opens the article; the square thumbnail is for the
  // listings. Without a cover there is no image and no gap where one would be:
  // the header keeps its original spacing above the body.
  const hasCover = Boolean(cover && isImageThumbnail(cover))

  return (
    <article className="longform space-y-8">
      <div className="article-measure">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to writing
        </Link>
      </div>

      {/*
        Title, cover and body are grouped so the cover sits 30px below the
        metadata and 30px above the opening paragraph. With no cover the group
        keeps the original 40px gap between the header and the body.

        The header shares the body's 640px measure (and the cover is capped at
        the same width), so title, image and text all start on one edge.
      */}
      <div className={cn('space-y-10', hasCover && 'space-y-[30px]')}>
        <header className="article-measure space-y-4">
          <h1 className="intro-title">
            {title}
          </h1>

          <ArticleMetadata category={category} date={publishedDate} minutes={readingTime(body, excerpt)} />
        </header>

        {hasCover && cover && (
          <PostCover src={cover} alt={coverAlt ?? `Cover illustration for ${title}`} />
        )}

        <div className="article-body prose prose-neutral max-w-none text-foreground dark:prose-invert">
          <Markdown>{body}</Markdown>
        </div>
      </div>

      {/*
        Topics close the article rather than crowding the header, so the reader
        reaches the opening paragraph sooner. Same shared pills as the Writing
        cards; a post without tags renders no footer at all.
      */}
      {tags.length > 0 && (
        <footer className="article-measure pt-4">
          <p className="mb-3 text-[13px] font-medium text-muted-foreground">Topics</p>
          <TagList tags={tags} />
        </footer>
      )}
    </article>
  )
}
