import { createElement } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { WritingPost } from '@/lib/writing'
import { ArticleMetadata } from '@/components/article-metadata'
import { TagList } from '@/components/tag-list'
import { isImageThumbnail, resolveThumbnail } from '@/components/post-thumbnails'
import { cn } from '@/lib/utils'

function Thumbnail({ thumbnail }: { thumbnail: string }) {
  const Drawing = resolveThumbnail(thumbnail)
  return (
    <div className="article-media">
      <div className="cover-frame">
        {isImageThumbnail(thumbnail) ? (
          <Image src={thumbnail} alt="" width={768} height={768} />
        ) : Drawing && createElement(Drawing)}
      </div>
    </div>
  )
}

export function PostCardList({ posts, showTags = false, homepage = false }: {
  posts: WritingPost[]
  showTags?: boolean
  homepage?: boolean
}) {
  return (
    <div className="writing-list">
      {posts.map(({ slug, title, excerpt, summary, publishedDate, category, tags, minutes, thumbnail }, index) => {
        const blurb = (homepage && summary) || excerpt
        const titleId = `post-${slug}`
        return (
          <article className={cn('article-row', homepage && index === 0 && 'article-row--lead')} key={slug}>
            <Link
              href={`/blog/${slug}/`}
              prefetch={homepage ? undefined : false}
              aria-labelledby={titleId}
              className={cn('article-link', !thumbnail && 'article-link--text-only')}
            >
              <div className="article-head">
                <ArticleMetadata category={category} date={publishedDate} minutes={minutes} />
                {homepage ? <h3 id={titleId} className="article-title">{title}</h3>
                  : <h2 id={titleId} className="article-title">{title}</h2>}
              </div>
              <div className="article-body-copy">
                {blurb && <p className={cn('article-excerpt', !homepage && 'line-clamp-2')}>{blurb}</p>}
                {showTags && tags.length > 0 && <div className="article-row-tags"><TagList tags={tags} /></div>}
              </div>
              {thumbnail && <Thumbnail thumbnail={thumbnail} />}
            </Link>
          </article>
        )
      })}
    </div>
  )
}
