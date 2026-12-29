import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://yeshrajawat.com',
  trailingSlash: 'always',
  integrations: [sitemap()],
  // Comments in the default code theme are too faint to read comfortably.
  markdown: { shikiConfig: { theme: 'github-dark-default' } },
  // Styles and scripts stay in their own files so the security policy in
  // public/.htaccess can block all inline code.
  build: { inlineStylesheets: 'never' },
  vite: {
    plugins: [tailwindcss()],
    build: { assetsInlineLimit: 0 },
  },
});
