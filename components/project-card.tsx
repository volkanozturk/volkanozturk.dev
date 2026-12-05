import { ArrowUpRight } from 'lucide-react'
import { projectHost, type Project } from '@/content/projects'
import { resolveProjectIcon } from '@/components/project-icons'

export function ProjectCardList({ projects, homepage = false }: { projects: Project[]; homepage?: boolean }) {
  const Title = homepage ? 'h3' : 'h2'
  return (
    <div className="projects-grid">
      {projects.map(({ slug, title, description, url, icon }) => {
        const Icon = resolveProjectIcon(icon)
        return (
          <article className="project-tile" key={slug}>
            <div className="project-tile-top">
              {Icon && <Icon />}
              <a href={url} target="_blank" rel="noopener noreferrer"
                className="project-external-link"
                aria-label={`Visit ${title} (opens in a new tab)`}
              >
                <ArrowUpRight aria-hidden strokeWidth={1.85} />
              </a>
            </div>
            <Title className="project-title">{title}</Title>
            <p className="project-description">{description}</p>
            <p className="project-host">{projectHost(url)}</p>
          </article>
        )
      })}
    </div>
  )
}
