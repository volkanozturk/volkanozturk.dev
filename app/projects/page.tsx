import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { ProjectCardList } from '@/components/project-card'
import { SectionHeading } from '@/components/section-heading'
import { projectCategories, projects } from '@/content/projects'

const TITLE = 'Projects'
const DESCRIPTION =
  'Independent products, creative ventures and experiments I’ve built outside of my day-to-day engineering work.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/projects' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/projects', type: 'website' },
}

export default function ProjectsPage() {
  return (
    <div className="page-stack">
      <PageHeader title={TITLE} description={DESCRIPTION} />

      {projectCategories.map(({ id, title }) => (
        <section key={id} aria-labelledby={id}>
          <SectionHeading id={id}>{title}</SectionHeading>
          <ProjectCardList projects={projects.filter((project) => project.category === id)} />
        </section>
      ))}
    </div>
  )
}
