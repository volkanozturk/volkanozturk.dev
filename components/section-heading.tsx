import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export function SectionHeading({ id, children, archive }: {
  id: string
  children: React.ReactNode
  archive?: { label: string; href: string }
}) {
  return (
    <div className="section-header">
      <h2 id={id} className="section-label">{children}</h2>
      {archive && <Link href={archive.href} className="archive-link">
        {archive.label}<ArrowRight aria-hidden strokeWidth={1.85} />
      </Link>}
    </div>
  )
}
