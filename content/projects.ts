/** The sections of the `/projects` page, in display order. */
export const projectCategories = [
  { id: 'digital-products', title: 'Digital Products' },
  { id: 'creative-ventures', title: 'Creative Ventures' },
] as const

export type ProjectCategory = (typeof projectCategories)[number]['id']

/**
 * Independent products, creative ventures and experiments, in display order.
 *
 * The one definition behind both the `Selected projects` section on the home
 * page, which takes the first two, and the `/projects` page, which groups them
 * by category, so a title, description or URL is never written down twice.
 */
export interface Project {
  /** Stable key. Not a route: these projects live on their own domains. */
  slug: string
  title: string
  category: ProjectCategory
  description: string
  homeDescription?: string
  /** Absolute URL. The card links out to it in a new tab. */
  url: string
  story?: string
  preview: { src: string; alt: string; width: number; height: number }
}

export const projects: Project[] = [
  {
    slug: 'straatgoed',
    title: 'Straatgoed',
    homeDescription: 'Everyday objects from Dutch streets, in 3D.',
    category: 'digital-products',
    description:
      'An interactive 3D catalogue of everyday objects from Dutch streets and the stories behind them.',
    url: 'https://straatgoed.nl/',
    preview: {
      src: '/images/projects/straatgoed.webp',
      alt: 'Straatgoed’s homepage with the headline “Dutch street life” beside a 3D scene of Amsterdam canal houses.',
      width: 1250,
      height: 830,
    },
  },
  {
    slug: 'huurcheck',
    title: 'HuurCheck',
    category: 'digital-products',
    description: 'A rent-screening tool for renters in the Netherlands.',
    url: 'https://www.huurcheck.net/',
    preview: {
      src: '/images/projects/huurcheck.webp',
      alt: 'HuurCheck’s rent screening form beside an illustration of Dutch canal houses.',
      width: 1250,
      height: 830,
    },
  },
  {
    slug: 'owntown',
    title: 'owntown.lol',
    category: 'digital-products',
    description:
      'A playful map-based ranking game where people vote for their place in the Netherlands.',
    url: 'https://www.owntown.lol/',
    preview: {
      src: '/images/projects/owntown.webp',
      alt: 'The owntown.lol leaderboard and live voting map of Dutch municipalities.',
      width: 1250,
      height: 830,
    },
  },
  {
    slug: 'neyimizmeshur',
    title: 'Neyimiz Meşhur',
    category: 'digital-products',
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
    slug: 'atlas-and-wonder',
    title: 'Atlas & Wonder',
    category: 'creative-ventures',
    description:
      "An independent children's educational animation brand exploring animals, nature and the world through storytelling and AI-assisted production.",
    url: 'https://www.youtube.com/@AtlasAndWonderKids',
    preview: {
      src: '/images/projects/atlas-and-wonder.webp',
      alt: 'Atlas and his dog Java lying in a mountain meadow beside the Atlas & Wonder logo and the slogan “Little Questions. Big Wonders.”',
      width: 1250,
      height: 830,
    },
  },
  {
    slug: 'oldbyte',
    title: 'OldByte',
    category: 'creative-ventures',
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
