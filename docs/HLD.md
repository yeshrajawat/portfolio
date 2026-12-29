# High-level design

How [yeshrajawat.com](https://yeshrajawat.com) is put together, and why. Read this first. The [low-level design](LLD.md) has the detail needed to build it.

**Status:** the site is built to this design. Connecting it to Cloudflare Workers, the CV and the first posts are still to come.

## 1. Purpose

The site shows what Yesh Rajawat can build, to two groups:

| Visitor | What they want | Where they get it |
|---|---|---|
| Recruiters and hiring managers | A quick view of skills and experience, and a way to get in touch | Homepage, CV download, contact section |
| Engineers and people who use the tools | Working products and how they were made | Product links, blog |

Everyone sees the same site. Asking visitors who they are would put a question in front of the content and mean maintaining two layouts.

### Goals

- Explain what Yesh builds within the first screen.
- Back each claim with something a visitor can open, read or download.
- Make publishing a post as simple as adding one Markdown file.
- Load quickly and stay readable without JavaScript.
- Keep the live site identical to the `master` branch.

### Out of scope

- Contact form, comments, accounts or any server-side code
- Cookies, or analytics that identify visitors
- A content management system
- Different layouts for different visitors

## 2. Page map

```mermaid
flowchart TD
    Home["Homepage /"]
    Blog["Blog list /blog/"]
    Post["Blog post /blog/post-name/"]
    CV["CV (PDF)"]
    Missing["404 page"]
    Products["JSONPort, LidAwake, FloatNote"]
    Social["Email, LinkedIn, GitHub"]

    Home --> Blog
    Home --> Post
    Blog --> Post
    Home --> CV
    Home --> Products
    Home --> Social
    Missing --> Home
```

The homepage runs in this order: intro, what I can build, products, experience timeline, tools, latest posts, quotes, contact.

Each post is one page: a short summary first, then the detailed version.

## 3. System overview

The site is static. Every page is turned into HTML before it is uploaded, so the web server only sends files.

```mermaid
flowchart LR
    subgraph Repo["GitHub repository"]
        Content["Content: Markdown posts and data files"]
        Code["Code: Astro components and styles"]
    end
    Build["Astro build"]
    Dist["Finished HTML, CSS, images"]
    Host["Cloudflare Workers"]
    Visitor["Visitor's browser"]

    Content --> Build
    Code --> Build
    Build --> Dist
    Dist --> Host
    Host --> Visitor
```

| Part | Responsibility |
|---|---|
| Content | Words and facts. Editing it needs no knowledge of the layout. |
| Components | Turn content into page sections. |
| Astro build | Checks the content, creates the pages and optimises images. |
| Cloudflare Workers | Builds `master` and serves the files over HTTPS. |
| Browser | Shows the page. The site's own JavaScript plays the JSONPort recording and copies the email address. Cloudflare adds a small script that counts visits. |

There is no database, API or background job.

## 4. Build and deploy flow

```mermaid
sequenceDiagram
    actor Dev as Yesh
    participant GH as GitHub
    participant CI as GitHub Actions
    participant CF as Cloudflare Workers

    Dev->>GH: Open a pull request
    GH->>CI: Check content, build and test
    CI-->>GH: Pass or fail
    GH->>CF: Build a preview
    CF-->>GH: Preview link
    Dev->>GH: Merge into master
    GH->>CF: Build and publish the live site
```

If a Cloudflare build fails, the current site stays up. Cloudflare doesn't wait for the tests, so `master` must only accept pull requests that passed them.

## 5. Technology choices

| Choice | Why | What else was considered |
|---|---|---|
| **Astro** | Sends finished HTML and has built-in, validated Markdown content | React with Vite, as in the previous version. It sent a nearly empty page and built everything in the browser, which is poor for link previews. |
| **Tailwind CSS** | Already used in this project. Design values live in one place. | Plain CSS, which would also work but needs more naming rules |
| **No React at launch** | Nothing on the site needs it. It can be added for a single component later. | Keeping React everywhere, which would send code that visitors don't need |
| **Markdown in Git** | Posts are versioned, reviewed and portable | A hosted CMS, which adds an account and a dependency for one author |
| **Cloudflare Workers** | Free for a static site, deploys from GitHub without stored credentials, and gives each branch a preview | Hostinger, which hosted the previous version. It costs money each year and needs an upload job. |
| **GitHub Actions** | Runs the checks and browser tests on every pull request | Testing only by hand, which is easy to forget |
| **Cloudflare Web Analytics** | Shows which pages are read, without cookies | Google Analytics, which is heavier and uses cookies |
| **Self-hosted font** | No request to another company when a page loads | Google Fonts |

## 6. Qualities the design protects

| Quality | How |
|---|---|
| Speed | Static pages, resized images, one font family, almost no JavaScript |
| Accessibility | WCAG 2.2 AA as the target: contrast, keyboard use, headings, reduced motion |
| Privacy | No cookies or advertising trackers. The only outside service is Cloudflare Web Analytics, which counts visits without identifying people. |
| Security | No server code or user input, and no deploy credentials to store. |
| Search and sharing | Real HTML, page descriptions, a sitemap, an RSS feed and preview images |
| Maintainability | Content is separate from layout and checked on every build |

## 7. Risks and trade-offs

| Risk or trade-off | Response |
|---|---|
| The repository is public, so committed drafts are public too | Keep unapproved drafts out of the repository until they are ready to publish |
| Cloudflare deploys `master` without waiting for GitHub Actions | Protect `master` so changes need a pull request with a passing `verify` check |
| A bad version could go live | Check the preview before merging, and roll back in the Cloudflare dashboard |
| Publishing needs a Git commit | Fine for one technical author |
| Ad blockers hide some visits from analytics | Read the numbers as trends, not exact counts |
| The scroll effect on the timeline isn't supported by every browser | Those visitors see the completed line, and no content depends on it |

## 8. Possible next steps

- A small public AI project
- More posts, starting with FloatNote
- A short `/hire/` page to link from job applications
