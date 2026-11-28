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

// Build-it-yourself projects on the Practice page.
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    number: z.number(),
    level: z.string(),
    minutes: z.number(),
    date: z.coerce.date(),
  }),
});

// "AI this week" news posts.
const news = defineCollection({
  loader: glob({ base: './src/content/news', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    week: z.string(),
  }),
});

// Tamil versions of lessons. The file name must match the English lesson's file name.
const lessonsTa = defineCollection({
  loader: glob({ base: './src/content/lessons-ta', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    number: z.number(),
    stage: z.number(),
    date: z.coerce.date(),
  }),
});

export const collections = { lessons, projects, news, lessonsTa };
