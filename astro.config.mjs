import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeArticle from './src/lib/rehype-article.mjs';

// The live address. If the domain changes, update this, `SITE.url` in src/config.ts
// and public/robots.txt together.
const SITE = 'https://truth-drops.mohanaadarsh3.workers.dev';

export default defineConfig({
  site: SITE,
  output: 'static',
  integrations: [sitemap()],
  markdown: {
    rehypePlugins: [rehypeArticle],
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
