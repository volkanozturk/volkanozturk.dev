import { Github, Linkedin, Twitter } from 'lucide-react'
import { socialLinks } from '@/lib/nav'
import { cn } from '@/lib/utils'

const icons = { GitHub: Github, 'X (Twitter)': Twitter, LinkedIn: Linkedin } as const

/** The site's three social destinations — unchanged URLs, shown as plain icons. */
export function SocialIcons({ className }: { className?: string }) {
  return (
    <ul className={cn('social-list', className)}>
      {socialLinks.map(({ href, label }) => {
        const Icon = icons[label]
        return (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="social-link"
            >
              <Icon strokeWidth={1.75} aria-hidden />
            </a>
          </li>
        )
      })}
    </ul>
  )
}
