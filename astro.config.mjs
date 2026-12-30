import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeArticle from './src/lib/rehype-article.mjs';

// The live address. If the domain changes, update this, `SITE.url` in src/config.ts
// and public/robots.txt together.
const SITE = 'https://truth-drops.mohanaadarsh3.workers.dev';

// Tells search engines when each article was published or last updated
function withDate(item) {
  const slug = item.url.match(/\/drops\/([^/]+)\/$/)?.[1];
  if (!slug) return item;
  const text = readFileSync(new URL(`./src/content/articles/${slug}.md`, import.meta.url), 'utf8');
  const date = text.match(/^updated:\s*(\S+)/m)?.[1] ?? text.match(/^date:\s*(\S+)/m)?.[1];
  return date ? { ...item, lastmod: new Date(date).toISOString() } : item;
}

export default defineConfig({
  site: SITE,
  output: 'static',
  integrations: [sitemap({ serialize: withDate })],
  markdown: {
    rehypePlugins: [rehypeArticle],
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
