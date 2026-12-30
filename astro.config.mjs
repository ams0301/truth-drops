import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The live address. If the domain changes, update this, `SITE.url` in src/config.ts
// and public/robots.txt together.
const SITE = 'https://truth-drops.mohanaadarsh3.workers.dev';

export default defineConfig({
  site: SITE,
  output: 'static',
  integrations: [sitemap()],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
