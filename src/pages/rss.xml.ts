import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedPosts } from '@/lib/posts';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();
  return rss({
    title: 'Yesh Rajawat: how I built things',
    description: 'A short summary of each project, and the detail behind it.',
    site: context.site!,
    items: posts.map(({ id, data }) => ({
      title: data.title,
      description: data.summary.problem,
      pubDate: data.published,
      link: `/blog/${id}/`,
    })),
  });
}
