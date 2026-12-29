# yeshrajawat.com

The source of [yeshrajawat.com](https://yeshrajawat.com): what I build, where I've worked, and a blog about how I built things.

It's a static site made with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com).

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
| Products | `src/data/products.ts` |
| Jobs | `src/data/experience.ts` |
| Tools | `src/data/tools.ts`, with icons in `src/assets/icons/tools/` |
| Quotes | `src/data/quotes.ts` |
| Blog posts | Add a Markdown file to `src/content/blog/` |
