export const SITE = {
  name: 'Truth Drops',
  tagline: 'For the discerning citizen.',
  // plain sentence for search results, link previews and the RSS feed
  description: 'Articles by Aadarsh Mohan Sinha on politics, public money and the media, for people who vote.',
  author: 'Aadarsh Mohan Sinha',
  email: 'mohanaadarsh3@gmail.com',
  url: 'https://truth-drops.mohanaadarsh3.workers.dev',
  // Code from Google Search Console ("HTML tag" method), only the part inside content="..."
  googleVerification: '',
  giscus: {
    enabled: false,
    repo: 'your-user/your-repo',
    repoId: '',
    category: 'Announcements',
    categoryId: '',
  },
};

export type SiteConfig = typeof SITE;
