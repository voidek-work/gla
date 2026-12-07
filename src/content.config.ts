import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const faqItemSchema = z.object({
  q: z.string(),
  a: z.string(),
});

const brands = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/brands' }),
  schema: z.object({
    lang: z.enum(['ru', 'ka', 'en']),
    slugKey: z.string(),
    brandName: z.string(),
    region: z.enum(['japan', 'germany', 'korea', 'usa', 'europe']),
    title: z.string(),
    description: z.string(),
    h1: z.string(),
    lead: z.string(),
    popularModels: z.array(z.string()),
    commonIssues: z.array(
      z.object({
        title: z.string(),
        detail: z.string(),
      })
    ),
    crmPriceIds: z.array(z.string()),
    featuredServices: z.array(z.string()),
    faq: z.array(faqItemSchema),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    lang: z.enum(['ru', 'ka', 'en']),
    slugKey: z.string(),
    category: z.enum([
      'diagnostics',
      'maintenance',
      'engine',
      'suspension',
      'transmission',
      'brakes',
      'electric',
      'body_interior',
    ]),
    title: z.string(),
    description: z.string(),
    h1: z.string(),
    lead: z.string(),
    durationLabel: z.string(),
    symptoms: z.array(z.string()),
    risks: z.array(z.string()),
    steps: z.array(z.string()),
    crmPriceIds: z.array(z.string()),
    relatedServices: z.array(z.string()),
    popularBrands: z.array(z.string()),
    faq: z.array(faqItemSchema),
  }),
});

const combos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/combos' }),
  schema: z.object({
    lang: z.enum(['ru', 'ka', 'en']),
    slugKey: z.string(),
    brandSlug: z.string(),
    brandName: z.string(),
    serviceSlug: z.string(),
    title: z.string(),
    description: z.string(),
    h1: z.string(),
    lead: z.string(),
    highlights: z.array(z.string()),
    symptoms: z.array(z.string()),
    crmPriceIds: z.array(z.string()),
    faq: z.array(faqItemSchema),
  }),
});

export const collections = { brands, services, combos };
