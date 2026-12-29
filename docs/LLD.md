# Low-level design

The detail needed to build and maintain [yeshrajawat.com](https://yeshrajawat.com). Read the [high-level design](HLD.md) first for the purpose and the main decisions.

**Status:** the site is built to this design. The deploy job, the CV and the first posts are still to come.

## 1. Tools

| Tool | Version line | Used for |
|---|---|---|
| Node.js | 24, set in `.nvmrc` (Astro 7 needs 22.23.4 or later) | Running the build |
| Astro | 7 | Pages, content and images |
| Tailwind CSS with `@tailwindcss/vite` | 4 | Styling |
| `@fontsource-variable/archivo` | 6 | Self-hosted font, including its width axis |
| `@astrojs/sitemap`, `@astrojs/rss` | 3, 4 | Sitemap and feed |
| `@astrojs/check`, TypeScript | Newest pair that works with Astro 7 | Type and template checks |
| Playwright with `@axe-core/playwright` | 1, 4 | Browser and accessibility tests |

Exact versions are pinned by `package-lock.json`, and CI installs with `npm ci`.

## 2. Folder structure

```text
.github/workflows/site.yml   checks every pull request, deploys master
docs/                        HLD.md and LLD.md
public/
  .htaccess                  404 page, caching and security headers
  cv/                        the public CV, without a phone number
  favicon.svg, og.png, robots.txt
src/
  assets/                    logo.svg, and images that Astro resizes
  components/                see section 3
  content/blog/              one Markdown file per post
  content.config.ts          blog post rules
  data/                      site.ts, products.ts, experience.ts, quotes.ts
  layouts/                   Base.astro, Post.astro
  pages/
    index.astro
    404.astro
    rss.xml.ts
    blog/index.astro
    blog/[id].astro
  styles/global.css          design values and base styles
tests/                       Playwright tests
```

`src/fetch.ts` must not be used as a file name, because Astro 7 reserves it.

## 3. Components

```mermaid
flowchart TD
    Base["Base layout"] --> Head["Seo"]
    Base --> Header["Header"]
    Base --> Footer["Contact"]
    Index["Homepage"] --> Base
    Index --> Hero["Hero"]
    Index --> Can["Capabilities"]
    Index --> Prod["Products"]
    Index --> Time["Timeline"]
    Index --> List["PostList"]
    Index --> Quotes["Quotes"]
    BlogIndex["Blog list"] --> Base
    BlogIndex --> List
    PostPage["Blog post"] --> PostLayout["Post layout"]
    PostLayout --> Base
    PostLayout --> Summary["PostSummary"]
    Footer --> Copy["CopyEmail"]
```

| Component | Input | Notes |
|---|---|---|
| `Seo` | `title`, `description`, `image?`, `type?` | Title, description, canonical link, preview tags |
| `Header` | none | Skip link, logo with name, and links that work from any page (`/#products`) |
| `Hero` | `site` | The page's only `h1`, plus Contact me, Download CV and Try my tools |
| `Capabilities` | none | Four short items, each linking to its proof |
| `Products` | `products` | JSONPort is large. LidAwake and FloatNote sit side by side. |
| `Timeline` | `experience` | See section 6 |
| `PostList` | `posts`, `limit?` | Homepage shows 3, the blog list shows all |
| `PostSummary` | `summary` | Problem, what I did, result |
| `Quotes` | `quotes` | Shown together, not in a carousel |
| `Contact` | `site` | Email, LinkedIn, GitHub and photo |
| `CopyEmail` | `email` | The only component with JavaScript |

Parts that aren't ready are left out instead of leading nowhere: the Download CV button needs the PDF in `public/cv/`, and the Blog link and homepage posts need at least one published post.

`CopyEmail` starts hidden and appears only when the browser can copy. After a click it says "Copied" in a live region. If copying fails, it asks the visitor to select the address, which is always visible as a normal link.

## 4. Content

### Contact email

Read from `CONTACT_EMAIL` at build time: `.env` locally, a GitHub Actions variable in CI. It still appears on the public page, but not in the source. Without it, the contact section shows LinkedIn and GitHub only.

### Site data

Typed TypeScript files in `src/data/`, checked during the build.

```ts
interface Product {
  name: string;
  description: string;
  image: ImageMetadata;
  imageAlt: string;
  primary: { label: string; href: string };
  source: string;
  featured: boolean; // exactly one is true
}

interface TimelineEntry {
  marker: string;        // "Now", "2021"
  title: string;         // role or degree
  place: string;
  period: string;        // "January 2023 to today"
  current: boolean;      // true only for the current job
  results: { headline: string; detail: string }[];
}

interface Quote {
  text: string;
  name: string;
  role: string;
}
```

Entries are listed newest first. The current job is always first and marked "Now". Personal products belong in the products section, so the timeline can't suggest that a job has ended.

### Blog posts

```ts
// src/content.config.ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().max(70),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    summary: z.object({
      problem: z.string().max(160),
      action: z.string().max(240),
      result: z.string().max(240),
    }),
    tags: z.array(z.string()).min(1).max(5),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
```

- The file name becomes the address: `building-jsonport.md` is served at `/blog/building-jsonport/`.
- `summary` is written once. The post and the blog list show all of it. The homepage, page description and feed use `summary.problem`.
- A missing or overlong field fails the build and names the file.
- `draft: true` hides a post from the built site, but **the file is still public on GitHub**. Unapproved drafts stay out of the repository.
- One helper, `getPublishedPosts()`, removes drafts and sorts by date. Every page and the feed use it.

The detailed part of each post uses the same headings: Background, Design (with a diagram), What went wrong, What I'd do differently. Diagrams are SVG or image files with a text description, so no diagram library is sent to visitors.

## 5. Visual design

### Colours

Defined once as CSS variables in `global.css` and exposed to Tailwind through `@theme`.

| Name | Light | Dark | Used for |
|---|---|---|---|
| `ground` | `#e6e8ea` | `#16181a` | Page background |
| `surface` | `#ffffff` | `#202326` | White sections and buttons |
| `panel` | `#d3d7da` | `#2b2f33` | LidAwake panel |
| `ink` | `#141414` | `#f2f3f4` | Text |
| `muted` | `#4a4e52` | `#b4b9be` | Secondary text |
| `accent-text` | `#bd2905` | `#ff6a42` | Links |
| `accent-field` | `#c92c06` | `#c92c06` | JSONPort and contact sections, with white text |
| `night` | `#141414` | `#0c0d0e` | Timeline background |
| `line` | `#ff4b1f` | `#ff4b1f` | Timeline line and "Now" |

There are two accents because `accent-field` reaches only 4.44:1 as small text on `ground`, just under the 4.5:1 minimum. Every text and background pair in use must reach 4.5:1.

Dark mode follows `prefers-color-scheme`. There is no switch, so nothing needs to be stored.

### Logo

The three-part triangle also used on Yesh's GitHub profile.

| File | Used for |
|---|---|
| `src/assets/logo.svg` | Header, beside the name. Transparent, so it works in light and dark mode. |
| `public/favicon.svg` | Browser tab. The same mark on a dark rounded square. |

It keeps its own gradient colours, which aren't used anywhere else on the site. Beside the name it is decorative, so screen readers skip it.

### Type

Archivo Variable, with system fonts as fallback. Headings use weight 800 and width 112%. Body text uses weight 400 at 18px with a line height of 1.5.

| Style | Size |
|---|---|
| Homepage headline | `clamp(42px, 8.4vw, 116px)` |
| Section heading | `clamp(40px, 7vw, 92px)` |
| Timeline marker | `clamp(76px, 14vw, 184px)` |
| Post title | `clamp(36px, 5vw, 64px)` |
| Post text | 18px, at most 68 characters a line |

Sizes use `rem` equivalents in code, so they follow the visitor's text size setting.

### Layout

Layouts wrap by available space (`flex-wrap`, `auto-fit` grids) and need few breakpoints. Supported from 360px wide with no sideways scrolling. Buttons and links in menus are at least 44px tall.

## 6. Timeline

An ordered list (`ol`), so it reads correctly without styles. The line and markers are decorative and hidden from screen readers.

```css
.timeline-line {
  transform-origin: top; /* full length by default */
}

@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .timeline-line {
      animation: draw linear both;
    }

    /* Kept in its own rule: the CSS minifier would fold the timeline into the
       shorthand above, which browsers reject. */
    .timeline > .timeline-line {
      animation-timeline: view();
      animation-range: entry 40% exit 10%;
    }
  }
}

@keyframes draw {
  from { transform: scaleY(0); }
  to   { transform: scaleY(1); }
}
```

| Situation | Result |
|---|---|
| Supported browser | The orange line grows over a grey one as the visitor scrolls |
| Unsupported browser | The orange line is complete |
| Reduced motion | The orange line is complete and still |

No JavaScript is involved, and text is never hidden while waiting for an animation.

## 7. Search and sharing

- Unique title and description on every page, with a canonical link
- Open Graph and Twitter tags, with a 1200 × 630 preview image
- `Person` structured data on the homepage and `BlogPosting` on posts
- `sitemap-index.xml`, `rss.xml` and `robots.txt`
- `site` set to `https://yeshrajawat.com`, and `trailingSlash: 'always'` so each page has one address

## 8. Accessibility

- One `h1` per page and no skipped heading levels
- A skip link, visible keyboard focus and real links and buttons
- Text descriptions for meaningful images, and empty ones for decoration
- Usable at 200% zoom and with JavaScript turned off

## 9. Performance targets

Measured on the built homepage. These are goals until the first build confirms them.

| Measure | Target |
|---|---|
| JavaScript | Under 5 KB |
| Total download on first view, mobile | Under 500 KB |
| Largest Contentful Paint, simulated mobile | Under 2.5 s |
| Cumulative Layout Shift | Under 0.1 |

Images use Astro's `<Image>` with set dimensions. Images below the first screen load lazily.

## 10. Server settings

`public/.htaccess` is uploaded with the site:

- Shows `/404.html` for missing pages, with a 404 status
- Caches `/_astro/` files for a year, since their names change with their content, and makes HTML revalidate
- Sets `X-Content-Type-Options`, `Referrer-Policy` and a Content Security Policy that allows only the site's own files. Inline `style` attributes are the one exception, because highlighted code in posts uses them.
- Turns off directory listings

The policy is tested on the built site first, because a wrong one can block styles.

## 11. Checks and deploy

One workflow with two jobs.

```mermaid
flowchart LR
    PR["Pull request"] --> Verify
    Push["Push to master"] --> Verify
    Verify["verify: check, build, test"] --> Gate{"On master?"}
    Gate -- No --> Stop["Finish"]
    Gate -- Yes --> Deploy["deploy: upload the tested files"]
    Deploy --> Smoke["Check the live site"]
```

**verify** runs `npm ci`, `astro check`, `astro build` and the Playwright tests, then saves `dist/` so the deployed files are the ones that were tested.

**deploy** runs only on `master`, one at a time, in a GitHub environment called `production` that only `master` can use:

1. Stop unless `dist/index.html` exists and the target path ends in `/public_html`.
2. Upload with `rsync` over SSH, using `--delay-updates --delete-after` so files switch over together at the end. `.well-known/` is never touched.
3. Request the live homepage and check that it contains the new commit's ID, which the build adds in a `meta` tag.

| Secret | Holds |
|---|---|
| `DEPLOY_HOST`, `DEPLOY_PORT`, `DEPLOY_USER` | SSH connection details |
| `DEPLOY_PATH` | Full path to the site's `public_html` |
| `DEPLOY_KEY` | A private key used only for this job |
| `DEPLOY_KNOWN_HOSTS` | The server's identity, so the job can't be sent to another server |

The workflow has read-only access to the repository, and third-party actions are pinned to a full commit ID.

**To confirm before building this:** SSH needs a Hostinger plan above Single. If the current plan has no SSH, the upload step changes to FTPS and the rest stays the same.

### First deploy

1. Download a full copy of the current `public_html`.
2. Run `rsync` with `--dry-run` and read the list of files it would delete.
3. Deploy for real only once that list is understood.

### Rollback

Revert the merge on `master`, and the workflow deploys the previous version. If GitHub is unavailable, upload the last saved `dist/` by hand.

## 12. Tests

| Test | Checks |
|---|---|
| Content | Every post passes the rules in section 4 |
| Pages | Home, blog list, each post and the 404 page load without console errors |
| Links | Every internal link and `#section` exists |
| Layout | No sideways scrolling at 360px and 1280px |
| Accessibility | No axe violations in light or dark mode |
| No JavaScript | Main content and email address are still there |
| Reduced motion | The timeline line is complete |
| Email | Copy email puts the right address on the clipboard |
| Privacy | No phone number or leftover template text in `dist/`, and no requests to other sites |

External links are checked by hand before a release, so another site's outage can't block a deploy.

## 13. Common tasks

| Task | How |
|---|---|
| Run locally | `npm install`, then `npm run dev` |
| Check everything | `npm run verify` |
| Add a post | Add a Markdown file to `src/content/blog/` and open a pull request |
| Change a job or product | Edit the matching file in `src/data/` |
| Update the CV | Replace the PDF in `public/cv/`. Never commit the copy with a phone number. |
