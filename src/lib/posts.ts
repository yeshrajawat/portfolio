import { getCollection, type CollectionEntry } from 'astro:content';

/** Every post that may appear on the site, newest first. */
export async function getPublishedPosts() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.published.getTime() - a.data.published.getTime());
}

/** The posts that share the most tags with this one, newest first when they share as many. */
export async function getRelatedPosts(post: CollectionEntry<'blog'>, count: number) {
  const shared = (other: CollectionEntry<'blog'>) =>
    other.data.tags.filter((tag) => post.data.tags.includes(tag)).length;
  const others = (await getPublishedPosts()).filter(({ id }) => id !== post.id);
  return others.sort((a, b) => shared(b) - shared(a)).slice(0, count);
}
