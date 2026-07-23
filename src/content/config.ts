import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { procedureEnSchema, procedureSchema } from '../lib/schema';

const procedures = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/procedures' }),
  schema: procedureSchema,
});

const proceduresEn = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/procedures-en' }),
  schema: procedureEnSchema,
});

export const collections = { procedures, proceduresEn };
