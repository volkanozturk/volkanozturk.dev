# Design standards

The single source of truth for how volkanozturk.dev looks and how its visual
assets are made. Where another document repeats something recorded here, this
file wins.

Every number below is read from the implementation, not chosen for the
document. If you change the code, change this file in the same commit.

---

## A. Editorial design

Use the approved full-site V5 design. The English-language homepage leads
with the introduction and latest writing, followed by selected projects.
Shared layout and interaction styles live in `app/editorial.css` and
`app/page-patterns.css`. Palette, measure, spacing and type tokens live in
`app/design-tokens.css` and feed the existing Tailwind utilities.

### Light and dark tokens

| Role | Light | Dark |
|---|---|---|
| Page | `#FCFBFA` | `#131210` |
| Sidebar | `#F5F3EE` | `#171614` |
| Card and interactive surface | `#F7F5F0` | `#1B1A17` |
| Hover surface | `#F1EDE5` | `#22201C` |
| Icon, tag-adjacent and code tint | `#EFECE5` | `#24221E` |
| Primary text | `#1C1A17` | `#F2EFE9` |
| Body text | `#3D3933` | `#D2CDC3` |
| Secondary text | `#5C574F` | `#A6A095` |
| Metadata and caption text | `#706A61` | `#8E887E` |
| Decorative separator | `#A49D92` | `#57524A` |
| Borders and rules | `#E9E4DB` | `#272521` |
| Strong border | `#D6CFC2` | `#3C3831` |
| Accent and focus | `#C2410C` | `#F28C4B` |
| Accent text on warm tints | `#9E3408` | `#F28C4B` |

The homepage introduction uses a transparent Amsterdam canal drawing served as
`public/images/canal-ink.webp`. Keep the original orange sun. In dark mode,
use `invert(1) hue-rotate(180deg)` with screen blending to lighten the ink
while retaining the warm hue. The biography links to the relocation story
with a brand-colored underline offset by 3px. The artwork sits beside the greeting on
phones and in the space right of the biography in wider containers. Its
absolute position preserves the text measure and the start of Latest Writing.
The image has empty alt text inside a labeled button. Click to cycle
through day, evening and night. The initial scene follows Amsterdam time
(07:00, 17:00 and 21:00). The theme preference remains independent.
Disable moving reflections when reduced motion is requested.

The left stroke of the V uses the brand color. Navigation icon strokes are
1.45 units wide. The sidebar shows the first book marked as reading. Below
1024px it appears after projects on Home. The footer has Dutch local time
and a link to the KNMI weather forecast.

The OldByte project preview is an AI-generated illustration, not a restoration
photograph. Its full-resolution source is `docs/artwork/oldbyte-macintosh-ai.png`;
the site serves the cropped `public/images/projects/oldbyte.webp`, and its alt
text says it is AI-generated. The restoration article keeps the original photos.

The active navigation, links
and interaction states use the orange accent. On tinted light surfaces, the
existing darker orange is used for active navigation and filter text, hovered
project titles and code annotations to maintain at least 4.5:1 contrast. Semantic category colors are
limited to the named category indicator.

### Layout and spacing

| Component | Dimensions |
|---|---|
| Main and footer | Centered in the space beside the sidebar, with a matching 780px maximum inner width |
| Horizontal gutters | 20px on phones, 32px from 640px, 40px from 1024px |
| Sidebar | Fixed from 1024px. 248px wide through 1279px and 256px from 1280px. Contact, social and theme controls sit at the bottom. |
| Responsive navigation | 56px sticky header below 1024px. Full inline navigation at 768–1023px, keyboard-operable disclosure below 768px. |
| Core spacing | 4, 8, 12, 16, 20, 24, 32 and 48px |
| Corners | 6px small, 8px medium, 10px large |
| Footer | Same gutters and center as main, with a 1px top rule and 22px above the copyright and domain |

The shell uses the existing route and theme state. A skip link puts focus on
main content. Focus uses a 2px orange outline with a 2px offset. Opening the
phone menu focuses the first link, and Escape closes it and restores focus.
Reduced motion removes spatial transitions for navigation and preserves the
Books component’s reduced-motion controls.

### Typography

Inter variable is self-hosted through `next/font/google`. Code and hostnames
use the system monospace stack. The Books shelf retains its own spine fonts.

| Role | Size and weight |
|---|---|
| Page and article headline | 30px on phones, 36px from 640px, weight 600 |
| Section heading | 20px, weight 600, sentence case |
| Writing row title | Home uses clamp(17px, 1.42vw, 20px), archive uses 17px then 18px from 640px, weight 600 |
| Project title | 17px through 600px and 19px above on Home, 20px on mobile Projects, 22px from 640px, weight 600 |
| Introduction | 16px on phones, 16.5px from 640px, up to 56ch |
| Writing excerpt | 14.5px regular, 15px featured. The featured description uses up to 62ch. |
| Metadata, category and tags | 12.5px metadata, weight 550 category, 12px weight 500 tags |
| Article body | 17px / 1.68 on phones, 18px / 1.72 from 640px |
| Article lead | 18.5px on phones, 20px from 640px |
| Article h2 / h3 | 23px / 19px on phones, 27px / 21px from 640px, weight 600 |
| Caption | 13.5px / 1.5 |
| Fenced and inline code | 14px fenced, 0.84em inline at normal weight |

### Editorial writing rows

Home shows full summaries when authored, falling back to the excerpt. Writing
uses the canonical excerpt with a two-line visual clamp while the full text
remains in the markup. Article titles and metadata can wrap. The full row is
one link with a focus outline and a color change on hover. Dividers and
right-aligned covers distinguish neighboring entries. Archive links sit next
to their homepage section headings. Writing loads article routes on activation
to limit background transfers on the long archive. The homepage retains its
default link prefetching.

### Article reading layout

Set once in `app/globals.css` (`.article-measure`, `.article-body`); the
Markdown renderer adds no spacing classes of its own, and no post needs any
special Markdown or frontmatter to get it.

| Thing | Value |
|---|---|
| Reading measure | **640px**, centred in the 780px column. The back link, header, cover and running text all share it, so they start on one edge |
| Wide content | figures, diagrams and code blocks (`.article-wide`) take the full column (up to 780px beside the sidebar), centred on the same axis |
| Mobile | measure and column coincide: 350px at a 390px viewport |
| Paragraphs | **8px** between consecutive paragraphs; 1.2em before any other element, and after the lead |
| Before h2 / after h2 | 2em / 0.55em of the heading size (54px / 15px desktop) |
| Before h3 / after h3 | 1.7em / 0.45em of the heading size |
| Figures | 2.4em above and below; images never upscaled past their own width and capped at `min(80vh, 720px)` tall, scaled on their own ratio (a portrait photo narrows rather than filling the column) |
| Image dimensions | read from each file's header at build time (`lib/image-size.ts`: PNG, JPEG, WebP, SVG), so every body image reserves its real ratio before it loads. Nothing is added to the Markdown. A missing or unreadable image fails the build with the path named |
| Lead | the first paragraph written directly in the body (`> p:first-of-type`). Image-only paragraphs render as `<figure>`, so a post that opens with photos still leads with its first real paragraph |
| Topics | tags sit at the end of the article under a small "Topics" label, not in the header |

Captions come only from a Markdown image title (`![alt](src "Caption")`). Alt
text is never shown as a caption.

The article cover uses the established 10px radius. The table wrapper and wide code blocks scroll horizontally within the article and can receive keyboard focus.

### Code blocks

Fenced blocks are rendered by `components/markdown.tsx`; the styles live in
`app/globals.css`.

- **Java highlighting.** ` ```java ` blocks are highlighted at build time by
  `lib/highlight.ts`, a small lexer with no dependency. It ships no client-side
  JavaScript, and it never injects HTML: tokens render as plain text spans.
  Other languages render unhighlighted.
- **Restrained palette.** Annotations use the brand orange accent, Java
  keywords are semibold, comments use the muted grey, and everything else
  stays the normal code colour.
- **Real code never wraps.** Whitespace and indentation are preserved. A line
  too long for a narrow screen scrolls horizontally inside the block, never the
  page.
- **Opt-in wrapping for prose.** Pseudo-code written as prose can wrap by
  opting in on the fence. Explicit line breaks are kept:

  ````text
  ```text wrap
  If this class exists,
  then register this configuration.
  ```
  ````

  Plain ` ```text ` does not wrap, so ASCII diagrams keep their alignment.

---

## B. Article visuals

Every published article should carry **two** images that show the same idea:

- a square `thumbnail`, used in the listings
- a horizontal `cover`, used at the top of the article

The thumbnail and cover are two compositions of the same concept, each designed
for its own aspect ratio. Keep their subject, palette, and visual language
consistent so readers recognise the same article. Do not create one format by
automatically cropping or stretching the other.

Style: modern minimal editorial illustration built from recognisable,
topic-specific objects — a browser window for a piece about layout, a queue
draining beside one that does not for consumer lag, two places and a route for
moving country. Warm off-white ground, charcoal and muted grey forms, restrained
burnt-orange accent. Subtle paper-like texture is fine.

Avoid: generic abstract imagery that could belong to any article, unrelated
geometric shapes, decorative objects, stock or photorealistic imagery, glossy
3D, neon, heavy gradients, logos and branded screenshots. **No readable title
text inside the illustration** — the page already has a heading. Any text at all
must be short and mean something to that article.

New visuals require approval before they replace an existing approved asset.
Do not regenerate or swap an approved image without being asked.

---

## C. Image sizes and usage

| | Square `thumbnail` | Horizontal `cover` |
|---|---|---|
| Export | 768×768 WebP | 1280×720 WebP (16:9) |
| Used on | home page, Writing index | article detail |
| Declared intrinsic | 768×768 | 1280×720 |
| Rendered at | 124px featured / 80px regular from 640px. 72px / 68px below 640px. | up to 640px desktop |
| Loading | `loading="lazy"` | `priority` |

Both live in `public/images/covers/`.

- The listing thumbnail is a square outer frame with an 8px radius and a 1px
  border. The same image is served in both themes. The 768×768 intrinsic
  declaration describes the square composition and lets CSS determine the
  display size. Existing optimized source files may be smaller square exports.
- The article cover is capped at **640px** on desktop — the same reading
  measure as the header and body text, so all three share a left edge. On mobile it uses the
  **full available article-content width** — there is deliberately no fixed
  320px cap. At a 390px viewport with 20px gutters that width is **350px**.
- Aspect ratio is always the file's own. No stretching, no unintended cropping:
  `w-full h-auto` scales it, and the declared width/height give the browser the
  ratio up front so nothing shifts while it loads.
- The cover is centred with **30px** clear above and below, a subtle 1px border
  and a 10px radius. No shadow, gradient or extra background.
- Preload comes from Next.js's `priority` prop, which emits
  `<link rel="preload" as="image" fetchPriority="high">` and drops the lazy
  attribute. Listing thumbnails stay lazy.
- **No inversion, recolouring or filters in dark mode.** The file is served as
  drawn, so never design one that depends on being flipped.
- Export optimised WebP with EXIF/ICC/XMP stripped. Judge the result by how it
  looks, not against an arbitrary byte target.

---

## D. Content fields

These fields are optional and live in a post's frontmatter
(`lib/posts.ts` parses and validates them).

| Field | Drives |
|---|---|
| `thumbnail` | the home and Writing images |
| `cover` | the article-detail cover |
| `coverAlt` | a description of the article cover for assistive technology |

- The article page uses `cover` only. `thumbnail` is for the listings and is
  never reused as the article image.
- Without a `cover`, the article renders **no image container and no empty
  gap** — the header keeps its normal spacing above the body.
- Never paste the header cover into the Markdown. Setting the frontmatter is
  the whole job; the template does the rest.
- In-body photographs and technical diagrams are independent of both fields and
  are unaffected by any of this.

---

## E. Category and tag styling

### Category indicators

`components/category-badge.tsx` pairs a named 12.5px category label with a
6px dot. The color identifies the category alongside the text.

| Category | Light text / dot | Dark text / dot |
|---|---|---|
| Engineering | `#365D7C` / `#4A799E` | `#A3C6E6` / `#7BAAD4` |
| Life | `#4B613F` / `#627D52` | `#B6CCA2` / `#8FA978` |
| Notes | `#9A471F` / `#B8592A` | `#F0B48A` / `#DC9463` |

Dates and reading times use tabular numbers and muted ink. Decorative
separators are hidden from assistive technology.

### Topic tags and filters

Writing and article topics use the existing restrained 12px, weight-500
tags on the card surface, with a subtle outline and secondary ink. The home
list omits topic tags. Category links retain the outlined treatment with
a warm tint and `aria-current` for the selection. All and the active category
both clear the filter. Changing categories starts on the first page.

### Writing pagination

Use the published order from `getAllPosts()`. Filter before slicing into
groups of at most ten. Keep `/blog/` as the first page. Export subsequent
pages at `/blog/page/2/` and category pages at paths such as
`/blog/page/engineering/` and `/blog/page/engineering/2/`. Each archive
has its own canonical URL. Include nonempty pages in the sitemap.

Keep Previous and Next at the ends of the control and mark the current
number with `aria-current="page"`. Hide pagination for a single page.
Links target `#writing-list` so the filters stay visible below the sticky
header. All entries and navigation are usable in the exported HTML.

---

## F. Projects

Home keeps the first two projects in source order. Use compact, linked
rows with 120px previews, reduced to 23% at 600px and below. Preserve the
Selected projects heading and archive link.

On Projects, group entries under the shared 20px section heading: Digital
Products first, then Creative Ventures. Each entry's `category` decides its
section and source order decides its place. Use one layout for every entry. The
left column takes 39%, the gap 5% and the preview 56%. Below 640px the preview
sits above its copy. All preview buttons have the same 1.65:1 aspect ratio. Keep natural
image proportions and show the full image in a native dialog. Test Escape,
the close button and return of focus to the preview.

Use the real Straatgoed, HuurCheck, owntown.lol and Neyimiz Meşhur site captures
under `public/images/projects/`. Capture HuurCheck with the canal houses and
rent form side by side, and owntown.lol with its leaderboard and live map.
Use the orange heart pin for owntown.lol. New previews are 1250×830 WebP. The Projects
card hides about the bottom 5% of a preview and the Home thumbnail crops to fit,
so keep branding clear of those edges. Atlas & Wonder uses its original YouTube
channel banner, cropped but not redrawn. Full-resolution sources of both are in
`docs/artwork/`. Keep product marks in `components/project-icons.tsx`.
OldByte pairs the Macintosh startup photo with a keyboard detail from that
same image. Reuse the original file and link to the restoration article.
Project data lives in `content/projects.ts` and styles in `app/products.css`.

---

## G. Change workflow

- **Inspect the current code before editing.** Do not trust a path or a
  component name from documentation without checking it still exists.
- **Reuse the shared components and tokens** in this document rather than
  introducing a parallel style.
- **Verify desktop, mobile, light and dark** before calling a change done, plus
  `npm run lint`, `npx tsc --noEmit` and `npm run build`.
- **Never silently replace an approved visual asset.** Report what you think is
  wrong with it and wait for a replacement.
- **Commit, push and deploy only when explicitly asked.**

### Deployment

The Cloudflare Pages project `volkanozturk-dev` is a **Direct Upload** project
(`Git Provider: No`). **Pushing to GitHub does not deploy anything.** A push
updates the repository only; production changes when someone uploads a build:

```bash
npm run build
npx wrangler pages deploy out --project-name=volkanozturk-dev --branch=main --commit-hash=$(git rev-parse HEAD)
```

Verify on the deployment hostname first (`<id>.volkanozturk-dev.pages.dev`),
then on `volkanozturk.dev`. Because asset URLs are stable, the apex can briefly
serve an edge-cached copy of a replaced image; its `must-revalidate` policy
clears that within 4 hours, or the exact paths can be purged.

### Canonical domain and redirects

The canonical origin is **`https://volkanozturk.dev`** (`lib/site.ts`), and it is
the only hostname the site should be indexed under. `www.volkanozturk.dev` must
redirect there permanently, preserving the path and the query string.

That redirect lives in **Cloudflare, not in Next.js**. A static export has no
server to run `redirects()` in, and `public/_redirects` cannot cover it either —
Pages applies that file only to requests which reach the Pages project, and `www`
is deliberately not attached to one. It is a zone-level Single Redirect (a
dynamic redirect rule in the `http_request_dynamic_redirect` phase):

| Field | Value |
|---|---|
| Rule name | `www to apex redirect` |
| Match | `(http.host eq "www.volkanozturk.dev")` |
| Target | `concat("https://volkanozturk.dev", http.request.uri.path)` |
| Status | `301` |
| `preserve_query_string` | `true` |

The target expression is **path-only on purpose**. `http.request.uri.query`
returns the query string without its `?`, so concatenating it would yield
`/blog/foo/utm_source=x`; `preserve_query_string` reattaches the real query
instead.

Two things must stay as they are:

- The `www` DNS record stays **proxied** through Cloudflare. The rule runs at the
  edge before any origin fetch, so an unproxied record would bypass it — and,
  with nothing else answering for `www`, return 522.
- **Do not add `www.volkanozturk.dev` as a Pages custom domain.** That serves a
  second indexable copy of the site at 200 instead of redirecting to the apex,
  which is the duplicate-content problem this rule exists to prevent.

Legacy locale URLs (`/en/`, `/tr/`, `/nl/`) are a separate concern and stay in
`public/_redirects`, where every historic URL resolves in a single hop. Do not
duplicate them as Cloudflare rules without a specific reason — two sources of
redirect truth is how chains and loops start.

---

## H. Books

The personal library shares the editorial page heading, background and
Shelf/List control. The original wall-mounted shelf, metal rails, category
labels, covers, contact shadows, and book extraction motion are specific to
the library. Its layout, data, and interactions live in `lib/bookshelf.ts`,
`components/books/`, and `app/books/books.css`.

| Component | Standard |
|---|---|
| Shelf measure | Up to 696px, with container-width shelf layouts |
| Spine typography | Inter with the production EB Garamond and Oswald styles for specific spines |
| Dialog | Up to 800px, with a 220px cover at desktop sizes and a 150px cover below 700px |
| Book routes | Each book keeps its standalone path, and opening it from the shelf updates that path |
| Imagery | Keep the exact edition’s cover image and original spine colors in either theme. See `docs/book-provenance.md`. |

Use the library design for the shelf and its book entries. Other pages use
the flat editorial components described above.
