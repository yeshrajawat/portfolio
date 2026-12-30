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
    /** What search results and shared links show. Write it with the words people would search for. */
    seo: z.object({
      /** " | Yesh Rajawat" is added after it, and Google cuts titles at about 60 characters. */
      title: z.string().min(15).max(45),
      description: z.string().min(70).max(160),
    }),
    tags: z.array(z.string()).min(1).max(5),
    /** Product name from src/data/products.ts. Its icon is shown beside the title. */
    project: z.string().optional(),
    /** Puts the post in the large tile on the homepage, ahead of newer ones. */
    featured: z.boolean().default(false),
    // Hides a post from the site only. The file is still public on GitHub.
    draft: z.boolean().default(false),
    /** Shown at the top of the post, on its tile on the blog page and when its link is shared. */
    cover: image(),
    /** For shared links, if the cover is smaller than 1200 x 630 or doesn't work cut to that shape. */
    share: image().optional(),
  }),
});

export const collections = { blog };
