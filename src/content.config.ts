import { z, defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    description: z.string().optional(),
    pubDate: z.coerce.date().optional(),
    coverImage: image().optional(),
    category: z.string().optional(),
    wide: z.boolean().optional(),
    draft: z.boolean().optional(),
  })
});

const rutas = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/rutas" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    cardSummary: z.string().optional(),
    category: z.string().optional(),
    afuCode: z.string().optional(),
    travelTime: z.string().optional(),
    frictionLevel: z.string().optional(),
    physicalDemand: z.string().optional(),
    originAddress: z.string().optional(),
    destinationBuilding: z.string().optional(),
    destinationUrl: z.string().url().optional(),
    missingLinkKm: z.string().optional(),
    gseLayer: z.string().optional(),
    videoPending: z.boolean().optional(),
    faq: z.array(z.object({
      q: z.string(),
      a: z.string(),
    })).optional(),
    coverImage: image().optional(),
    stravaLink: z.string().url().optional(),
    googleEarthLink: z.string().url().optional(),
    gpxFile: z.string().optional(),
    description: z.string().optional(),
    distance: z.string().optional(),
    elevation: z.string().optional(),
    difficulty: z.string().optional(),
    terrain: z.string().optional(),
    youtubeId: z.string().optional(),
    mapIframe: z.string().optional(),
  })
});

export const collections = {
  blog,
  rutas,
};
