# yeshrajawat.com

The source of [yeshrajawat.com](https://yeshrajawat.com): what I build, where I've worked, and a blog about how I built things.

It's a static site made with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com).

<a href="https://yeshrajawat.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.jpg">
    <img src="docs/screenshots/home-light.jpg" alt="The homepage. Its headline reads: I build backend systems, web apps and Mac tools.">
  </picture>
</a>

## What it looks like

The site follows your device's light or dark mode.

| | |
|---|---|
| **What I can build**<br><img src="docs/screenshots/build.jpg" alt="Four tiles: backend services, web apps, Mac apps and work with AI agents"> | **JSONPort**, with a recording of the real app<br><img src="docs/screenshots/jsonport.jpg" alt="JSONPort section with a list of its tools beside a recording of the app"> |
| **Experience**<br><img src="docs/screenshots/experience.jpg" alt="A timeline of jobs with a card for each result"> | **What I work with**<br><img src="docs/screenshots/tools.jpg" alt="Coloured logos of languages and tools, grouped into six tiles"> |

**Blog posts** start with a short summary, then go into detail:

<img src="docs/screenshots/blog-post.jpg" alt="The top of the post Building LidAwake with Claude, showing its problem, action and result">

**On a phone:**

<p>
  <img src="docs/screenshots/phone-home.jpg" width="32%" alt="The homepage on a phone">
  <img src="docs/screenshots/phone-jsonport.jpg" width="32%" alt="The JSONPort section on a phone">
  <img src="docs/screenshots/phone-post.jpg" width="32%" alt="A blog post on a phone">
</p>

## Design docs

- [High-level design](docs/HLD.md): purpose, page map, system overview and technology choices
- [Low-level design](docs/LLD.md): components, content rules, styling, tests and deployment

## Run it locally

You need Node.js 22.23.4 or later.

```sh
npm install
cp .env.example .env   # then add the contact email
npm run dev
```

The site opens at http://localhost:4321.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site and reloads as you edit |
| `npm run build` | Builds the finished site into `dist/` |
| `npm run verify` | Checks types, builds and runs every test |

The tests use your installed copy of Google Chrome.

## Change the content

| To change | Edit |
|---|---|
| Name, headline, links | `src/data/site.ts` |
| Projects | `src/data/products.ts` |
| Jobs | `src/data/experience.ts` |
| Tools | `src/data/tools.ts`, with icons in `src/assets/icons/tools/` |
| Quotes | `src/data/quotes.ts` |
| Blog posts | Copy [`docs/post-template.md`](docs/post-template.md) into `src/content/blog/` and fill it in. `project` shows that project's icon, and tags that name a tool show its logo |
| Logo colours | `src/lib/icons.ts` |
| Screenshots above | `docs/screenshots/` |
