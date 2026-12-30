/**
 * What search engines and link previews are told about each page.
 * Preview pictures live in public/og and are made by `npm run cards`.
 */
import { existsSync } from 'node:fs';
import type { CollectionEntry } from 'astro:content';
import { SITE } from '../config';
import { iso } from './format';

const abs = (path: string) => new URL(path, SITE.url).href;

/** The article's own preview picture, or the site's if it has none yet. */
export function cardFor(slug?: string) {
  const own = !!slug && existsSync(`public/og/${slug}.png`);
  return { url: abs(`/og/${own ? slug : 'site'}.png`), own };
}

const person = {
  '@type': 'Person',
  '@id': abs('/about/#author'),
  name: SITE.author,
  url: abs('/about/'),
};

const website = {
  '@type': 'WebSite',
  '@id': abs('/#website'),
  name: SITE.name,
  url: abs('/'),
  description: SITE.description,
  inLanguage: 'en-IN',
  publisher: person,
};

export const siteLd = () => ({ '@context': 'https://schema.org', ...website });

export const aboutLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: abs('/about/'),
  mainEntity: { ...person, description: `Writes ${SITE.name}, on politics, public money and the media.` },
});

export function articleLd({ slug, data }: CollectionEntry<'articles'>) {
  const url = abs(`/drops/${slug}/`);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: data.title,
        ...(data.seoTitle && { alternativeHeadline: data.seoTitle }),
        description: data.description,
        image: [cardFor(slug).url],
        datePublished: iso(data.date),
        dateModified: iso(data.updated ?? data.date),
        author: person,
        publisher: person,
        mainEntityOfPage: url,
        url,
        inLanguage: 'en-IN',
        keywords: data.tags.join(', '),
        ...(data.sources.length > 0 && { citation: data.sources.map((s) => s.url) }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE.name, item: abs('/') },
          { '@type': 'ListItem', position: 2, name: 'The Archive', item: abs('/archive/') },
          { '@type': 'ListItem', position: 3, name: data.title },
        ],
      },
    ],
  };
}
