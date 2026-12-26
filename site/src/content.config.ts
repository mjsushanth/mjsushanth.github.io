import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

export const collections = {
    claims: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/ai-claims' }) }),
};
