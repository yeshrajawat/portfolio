import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
  schema: ({ image }) => z.object({
    title: z.string().max(70),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    summary: z.object({
      problem: z.string().max(160),
      action: z.string().max(240),
      result: z.string().max(240),
    }),
    tags: z.array(z.string()).min(1).max(5),
    /** Product name from src/data/products.ts. Its icon is shown beside the title. */
    project: z.string().optional(),
    /** Puts the post in the large tile on the homepage, ahead of newer ones. */
    featured: z.boolean().default(false),
    // Hides a post from the site only. The file is still public on GitHub.
    draft: z.boolean().default(false),
    /** The picture on the post's tile on the blog page. */
    cover: image().optional(),
  }),
});

export const collections = { blog };
