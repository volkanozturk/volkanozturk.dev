import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ShelfPick } from '@/components/shelf-pick'
import { SiteShell } from '@/components/site-shell'
import { ThemeScript } from '@/components/theme-script'
import { Footer } from '@/components/footer'
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL, TWITTER_HANDLE } from '@/lib/site'
import './design-tokens.css'
import './globals.css'
import './editorial.css'
import './page-patterns.css'
import './products.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-geist-sans',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s · Volkan Öztürk',
  },
  description: SITE_DESCRIPTION,
  authors: [{ name: 'Volkan Öztürk', url: SITE_URL }],
  creator: 'Volkan Öztürk',
  alternates: { canonical: '/' },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_TITLE,
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: TWITTER_HANDLE,
    creator: TWITTER_HANDLE,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={inter.variable}
      // `globals.css` sets smooth scrolling; this keeps route changes jumping
      // straight to the top, which Next.js 16 no longer does on its own.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body>
        <SiteShell shelf={<ShelfPick />}>
          <main id="main-content" tabIndex={-1} className="main content-frame">
            {children}
          </main>
          <Footer />
        </SiteShell>
      </body>
    </html>
  )
}
