import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { CATEGORIES } from './lib/categories.ts';

const posts = defineCollection({
  loader: glob({
    pattern: '*/index.md',
    base: './src/data/posts',
    // Astro 7.3.1's default id generation already strips the trailing
    // `/index`, so this isn't working around that. It's here to pin the id
    // to the literal post directory name, rather than routing it through
    // Astro's slugify helper (which would lowercase/dash-transform it) -
    // the slug is the directory, verbatim.
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      summary: z.string().min(1),
      tags: z.array(
        z
          .string()
          .regex(
            /^[a-z0-9]+(-[a-z0-9]+)*$/,
            'tags must be lowercase kebab-case',
          ),
      ),
      // Optional here and required by the blog repo's own check, so a post
      // written before 2026-12-29 still builds.
      category: z.enum(CATEGORIES).optional(),
      cover: image().optional(),
      draft: z.boolean().default(false),
      lang: z.enum(['ko', 'en']).default('ko'),
      // An archived post leaves the list, tags, feeds and sitemap, and is
      // served as written at /blog/archive/<slug>. Its old address forwards
      // there. supersededBy names the slug of the post that replaces it.
      archived: z.boolean().default(false),
      supersededBy: z
        .string()
        .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'supersededBy must be a post slug')
        .optional(),
    }),
});

export const collections = { posts };
