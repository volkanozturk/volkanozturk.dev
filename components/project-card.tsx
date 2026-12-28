import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { projectHost, type Project } from '@/content/projects'
import { ProductMark } from './project-icons'
import { ProjectPreview } from './project-preview'

export function ProjectCardList({ projects, homepage = false }: { projects: Project[]; homepage?: boolean }) {
  return (
    <div className={homepage ? 'project-pair' : 'project-catalog'}>
      {projects.map(({ slug, title, description, homeDescription, url, preview, story }) => {
        const media = (
          <Image
            src={preview.src}
            width={preview.width}
            height={preview.height}
            alt={homepage ? '' : preview.alt}
          />
        )
        return (
          <article key={slug} data-product={slug} className="product">
            <div className="product-copy">
              <h3 className="product-title">
                <a href={url} target="_blank" rel="noopener noreferrer"
                  aria-label={`Visit ${title} (opens in a new tab)`}>
                  <ProductMark slug={slug} />{title}<ArrowUpRight className="outbound" aria-hidden />
                </a>
              </h3>
              <p>{homepage ? homeDescription ?? description : description}</p>
              {!homepage && (
                <div className="product-links">
                  <span>{projectHost(url)}<ArrowUpRight aria-hidden /></span>
                  {story && <Link className="story-link" href={story}>Read story</Link>}
                </div>
              )}
            </div>
            {homepage ? <div className="product-stage">{media}</div> :
              <ProjectPreview title={title}>{media}</ProjectPreview>}
          </article>
        )
      })}
    </div>
  )
}
