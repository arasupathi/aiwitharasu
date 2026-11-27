import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Every Markdown file in src/content/lessons becomes one lesson page.
const lessons = defineCollection({
  loader: glob({ base: './src/content/lessons', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // stage = which roadmap stage (1 to 6); number = position inside that stage.
    number: z.number(),
    stage: z.number(),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { lessons };
