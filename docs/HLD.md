# High-level design

How [yeshrajawat.com](https://yeshrajawat.com) is put together, and why. Read this first. The [low-level design](LLD.md) has the detail needed to build it.

**Status:** agreed design, written before the build. It will be corrected after the build to match what was actually made.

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
- Analytics and cookies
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

The homepage runs in this order: intro, what I can build, products, experience timeline, latest posts, quotes, contact.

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
    Host["Hostinger web server"]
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
| Hostinger | Serves the files over HTTPS. |
| Browser | Shows the page. JavaScript is only used to copy the email address. |

There is no database, API or background job.

## 4. Build and deploy flow

```mermaid
sequenceDiagram
    actor Dev as Yesh
    participant GH as GitHub
    participant CI as GitHub Actions
    participant Host as Hostinger

    Dev->>GH: Open a pull request
    GH->>CI: Check content, build and test
    CI-->>GH: Pass or fail
    Dev->>GH: Merge into master
    GH->>CI: Check, build and test again
    CI->>Host: Upload the finished files over SSH
    CI->>Host: Request the live homepage
    Host-->>CI: Confirm the new version is live
```

A failed check stops the deploy, and the current site stays up. Pull requests never receive the deploy credentials.

## 5. Technology choices

| Choice | Why | What else was considered |
|---|---|---|
| **Astro** | Sends finished HTML and has built-in, validated Markdown content | React with Vite, as in the previous version. It sent a nearly empty page and built everything in the browser, which is poor for link previews. |
| **Tailwind CSS** | Already used in this project. Design values live in one place. | Plain CSS, which would also work but needs more naming rules |
| **No React at launch** | Nothing on the site needs it. It can be added for a single component later. | Keeping React everywhere, which would send code that visitors don't need |
| **Markdown in Git** | Posts are versioned, reviewed and portable | A hosted CMS, which adds an account and a dependency for one author |
| **Hostinger** | Already hosts the domain | Moving to another static host, which has no clear benefit yet |
| **GitHub Actions** | The code is already on GitHub, and it keeps the site and repository in step | Uploading by hand, which is how the two drifted apart before |
| **Self-hosted font** | No request to another company when a page loads | Google Fonts |

## 6. Qualities the design protects

| Quality | How |
|---|---|
| Speed | Static pages, resized images, one font family, almost no JavaScript |
| Accessibility | WCAG 2.2 AA as the target: contrast, keyboard use, headings, reduced motion |
| Privacy | No cookies, trackers or third-party requests |
| Security | No server code or user input. Deploy credentials stay in GitHub's encrypted secrets. |
| Search and sharing | Real HTML, page descriptions, a sitemap, an RSS feed and preview images |
| Maintainability | Content is separate from layout and checked on every build |

## 7. Risks and trade-offs

| Risk or trade-off | Response |
|---|---|
| The repository is public, so committed drafts are public too | Keep unapproved drafts out of the repository until they are ready to publish |
| A bad deploy could delete files on the server | Back up before the first deploy, do a trial run, and refuse to run if the target or build looks wrong |
| The deploy key can reach the whole hosting account | Use a key made only for this job, limit it to `master`, and replace it if it may have leaked |
| Publishing needs a Git commit | Fine for one technical author |
| Without analytics, nobody knows which posts are read | Accepted at launch. A privacy-friendly counter can be added later. |
| The scroll effect on the timeline isn't supported by every browser | Those visitors see the completed line, and no content depends on it |

## 8. Possible next steps

- A small public AI project
- More posts, starting with FloatNote
- A short `/hire/` page to link from job applications
