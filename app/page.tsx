import Image from 'next/image'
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
        <Image src="/images/canal-houses.webp" alt="" width={640} height={320}
          className="intro-art" loading="eager" />
        <h1 id="intro-heading" className="intro-title">Hi, I&rsquo;m Volkan.</h1>
        <p className="intro-bio">
          I&rsquo;m a software engineer based in the Netherlands. I write about building
          reliable software, the things I learn along the way, and everyday life&mdash;from
          engineering challenges to starting a new chapter in another country.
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
        <p className="projects-intro">A few independent products and experiments I&rsquo;ve built.</p>
        <ProjectCardList projects={selected} homepage />
      </section>
    </>
  )
}
