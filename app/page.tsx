import { Canal } from '@/components/dutch-time'
import { ShelfPick } from '@/components/shelf-pick'
import Link from 'next/link'
import { getAllPosts } from '@/lib/posts'
import { PostCardList } from '@/components/post-card'
import { ProjectCardList } from '@/components/project-card'
import { SectionHeading } from '@/components/section-heading'
import { projects } from '@/content/projects'
import { toWritingPost } from '@/lib/writing'

export default function HomePage() {
  const posts = getAllPosts()
  const latest = posts.slice(0, 3).map(toWritingPost)
  const selected = projects.slice(0, 2)

  return (
    <>
      <section className="intro" aria-labelledby="intro-heading">
        <Canal />
        <h1 id="intro-heading" className="intro-title">Hi, I&rsquo;m Volkan.</h1>
        <p className="intro-bio">
          I&rsquo;m a software engineer in the Netherlands. I write about building reliable
          software and life after <Link href="/blog/from-istanbul-to-a-new-home/">moving here from Istanbul</Link>.
        </p>
      </section>

      <section className="writing-section" aria-labelledby="writing-heading">
        <SectionHeading id="writing-heading" archive={posts.length > latest.length
          ? { href: '/blog/', label: `View all ${posts.length} posts` } : undefined}>
          Latest writing
        </SectionHeading>
        <PostCardList posts={latest} homepage />
      </section>

      <section className="projects-section" aria-labelledby="projects-heading">
        <SectionHeading id="projects-heading" archive={projects.length > selected.length
          ? { href: '/projects/', label: `View all ${projects.length} projects` } : undefined}>
          Selected projects
        </SectionHeading>
        <ProjectCardList projects={selected} homepage />
      </section>
      <ShelfPick />
    </>
  )
}
