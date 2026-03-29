import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { glob } from 'astro/loaders';

const docs = defineCollection({
  loader: docsLoader(),
  schema: docsSchema(),
});

const skills = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/generated/skills' }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    origin: z.string().optional(),
    slug: z.string().optional(),
    category: z.string().optional(),
  }),
});

const agents = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/generated/agents' }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    tools: z.string().optional(),
    model: z.string().optional(),
    slug: z.string().optional(),
    category: z.string().optional(),
  }),
});

const commands = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/generated/commands' }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    slug: z.string().optional(),
    category: z.string().optional(),
  }),
});

export const collections = { docs, skills, agents, commands };
