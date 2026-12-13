/**
 * Independent products and experiments, newest first.
 *
 * The one definition behind both the `Selected projects` section on the home
 * page and the `/projects` page, so a title, description or URL is never
 * written down twice.
 */
export interface Project {
  /** Stable key. Not a route: these projects live on their own domains. */
  slug: string
  title: string
  description: string
  /** Absolute URL. The card links out to it in a new tab. */
  url: string
  story?: string
  preview: { src: string; alt: string; width: number; height: number }
}

export const projects: Project[] = [
  {
    slug: 'huurcheck',
    title: 'HuurCheck',
    description: 'A rent-screening tool for renters in the Netherlands.',
    url: 'https://www.huurcheck.net/',
    preview: {
      src: '/images/projects/huurcheck.webp',
      alt: 'HuurCheck’s rent check form with address, rent and contract fields.',
      width: 1250,
      height: 830,
    },
  },
  {
    slug: 'owntown',
    title: 'owntown.lol',
    description:
      'A playful map-based ranking game where people vote for their place in the Netherlands.',
    url: 'https://www.owntown.lol/',
    preview: {
      src: '/images/projects/owntown.webp',
      alt: 'The owntown.lol live voting map of the Netherlands.',
      width: 1150,
      height: 840,
    },
  },
  {
    slug: 'neyimizmeshur',
    title: 'Neyimiz Meşhur',
    description:
      "A Turkish travel and food guide to what each of Turkey's 81 provinces is famous for.",
    url: 'https://neyimizmeshur.com/',
    preview: {
      src: '/images/projects/neyimizmeshur.webp',
      alt: 'Neyimiz Meşhur’s city search and Turkish travel guide.',
      width: 1250,
      height: 830,
    },
  },
  {
    slug: 'oldbyte',
    title: 'OldByte',
    description:
      'A small vintage-computing project where I restore classic Macintosh computers and help them find new homes.',
    url: 'https://www.etsy.com/shop/OldByte',
    story: '/blog/bringing-old-macs-back-to-life/',
    preview: {
      src: '/images/projects/oldbyte.webp',
      alt: 'AI-generated illustration of a vintage Macintosh 128K on a desk, not a photo of a restored machine.',
      width: 1250,
      height: 830,
    },
  },
]

/**
 * The card's one line of metadata. Derived from `url` rather than written by
 * hand so it cannot drift from the link, and deliberately nothing more: no
 * stack, no status, no counts. A project that lives under a path on a shared
 * host (a shop page, say) keeps that path, so the line names the project and
 * not just the platform.
 */
export function projectHost(url: string): string {
  try {
    const { host, pathname } = new URL(url)
    return host.replace(/^www\./, '') + pathname.replace(/\/+$/, '')
  } catch {
    return url
  }
}
