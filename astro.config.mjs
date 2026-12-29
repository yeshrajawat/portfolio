import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

/** Opens links to other sites in a new tab, as everywhere else on the site. */
const externalLinks = {
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      if (!/^https?:/.test(node.properties.href ?? '')) return;
      ctx.setProperty(node, 'target', '_blank');
      ctx.setProperty(node, 'rel', 'noopener');
    },
  },
};

export default defineConfig({
  site: 'https://yeshrajawat.com',
  trailingSlash: 'always',
  integrations: [sitemap()],
  // Comments in the default code theme are too faint to read comfortably.
  markdown: {
    processor: satteri({ hastPlugins: [externalLinks] }),
    shikiConfig: { theme: 'github-dark-default' },
  },
  // Styles and scripts stay in their own files so the security policy in
  // public/_headers can block all inline code.
  build: { inlineStylesheets: 'never' },
  vite: {
    plugins: [tailwindcss()],
    build: { assetsInlineLimit: 0 },
  },
});
