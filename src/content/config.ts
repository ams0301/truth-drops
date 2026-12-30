import { defineCollection, z } from 'astro:content';

const articles = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    seoTitle: z.string().optional(),               // title shown on Google; the headline on the page stays `title`
    description: z.string(),                       // short standfirst for cards / SEO
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),           // set when an article is corrected or updated
    tags: z.array(z.string()).default([]),
    controversial: z.boolean().default(false),     // shows the "uncut" badge
    uncool: z.boolean().default(false),            // shows the lime "uncool truth" badge
    draft: z.boolean().default(false),
    // optional; listed under "Sources" at the end of the article
    sources: z.array(z.object({
      title: z.string(),
      url: z.string().url(),
      publisher: z.string().optional(),
    })).default([]),
  }),
});

export const collections = { articles };
