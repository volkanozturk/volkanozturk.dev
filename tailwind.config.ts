import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  /*
   * `dark` is applied at runtime rather than written into any component, so
   * without this the whole `.dark` token block in globals.css gets purged and
   * the dark palette silently does nothing.
   */
  safelist: ['dark'],
  theme: {
    extend: {
      screens: {
        // Narrow phones stack the card; everything above keeps the desktop shape.
        xs: '400px',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        /*
         * No web font for code: the platform's own monospace face, so code
         * blocks cost no download. (An undefined font variable used to lead
         * this list, which invalidated the whole declaration and let code
         * inherit Inter.)
         */
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          '"Liberation Mono"',
          '"Courier New"',
          'monospace',
        ],
      },
      colors: {
        border: 'rgb(from var(--border) r g b / <alpha-value>)',
        input: 'rgb(from var(--input) r g b / <alpha-value>)',
        ring: 'rgb(from var(--ring) r g b / <alpha-value>)',
        background: 'rgb(from var(--background) r g b / <alpha-value>)',
        foreground: 'rgb(from var(--foreground) r g b / <alpha-value>)',
        primary: {
          DEFAULT: 'rgb(from var(--primary) r g b / <alpha-value>)',
          foreground: 'rgb(from var(--primary-foreground) r g b / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'rgb(from var(--secondary) r g b / <alpha-value>)',
          foreground: 'rgb(from var(--secondary-foreground) r g b / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(from var(--muted) r g b / <alpha-value>)',
          foreground: 'rgb(from var(--muted-foreground) r g b / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(from var(--accent) r g b / <alpha-value>)',
          foreground: 'rgb(from var(--accent-foreground) r g b / <alpha-value>)',
        },
        card: 'rgb(from var(--card) r g b / <alpha-value>)',
        sidebar: 'rgb(from var(--sidebar) r g b / <alpha-value>)',
        // Topic tags: deliberately neutral, so they stay behind the categories.
        tag: {
          DEFAULT: 'var(--tag)',
          border: 'var(--tag-border)',
          foreground: 'var(--tag-foreground)',
        },
        // The one accent colour: links, focus rings, active nav and filters.
        brand: {
          DEFAULT: 'rgb(from var(--brand) r g b / <alpha-value>)',
          // Decorative only (the small dots) — never used for text.
          bright: 'rgb(from var(--brand-bright) r g b / <alpha-value>)',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: 'none',
            color: 'var(--foreground)',
            a: {
              color: 'var(--brand)',
              textUnderlineOffset: '4px',
              '&:hover': {
                color: 'var(--brand)',
              },
            },
            'h1, h2, h3, h4': {
              color: 'var(--foreground)',
            },
            /*
             * Inline code is a monospace face beside Inter, which reads larger
             * and heavier at the same size and weight, so it is set a step
             * smaller and at normal weight to sit level with the sentence.
             */
            code: {
              color: 'var(--foreground)',
              backgroundColor: 'var(--muted)',
              borderRadius: '4px',
              padding: '2px 5px',
              fontSize: '0.84em',
              fontWeight: '400',
            },
            'code::before': { content: '""' },
            'code::after': { content: '""' },
            pre: {
              color: 'var(--foreground)',
              backgroundColor: 'var(--muted)',
            },
            // Code inside a block must not inherit the inline-code chrome.
            'pre code': {
              backgroundColor: 'transparent',
              padding: '0',
              borderRadius: '0',
              color: 'inherit',
              fontWeight: 'inherit',
            },
          },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}

export default config
