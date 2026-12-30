import { z } from "zod";

const imageSchema = z
  .object({
    url: z.string().min(1),
    filename: z.string().min(1),
    width: z.number().optional(),
    height: z.number().optional(),
  })
  .nullable()
  .optional();

const galleryImageSchema = z.object({
  url: z.string().min(1),
  filename: z.string().min(1),
  width: z.number().optional(),
  height: z.number().optional(),
  alt: z.string().min(1, "Alt text is required."),
});

export const activityCreateSchema = z.object({
  slug: z
    .string()
    .min(1, "Slug is required.")
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers and hyphens."),
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
  icon: z.string().min(1, "Icon is required."),
  image: imageSchema,
  order: z.number().int().optional(),
  published: z.boolean().optional(),
});
export const activityUpdateSchema = activityCreateSchema.partial();

export const teamCreateSchema = z.object({
  name: z.string().min(1, "Name is required."),
  role: z.string().min(1, "Role is required."),
  bio: z.string().nullable().optional(),
  photo: imageSchema,
  isPresident: z.boolean().optional(),
  order: z.number().int().optional(),
  published: z.boolean().optional(),
});
export const teamUpdateSchema = teamCreateSchema.partial();

export const galleryCreateSchema = z.object({
  image: galleryImageSchema,
  caption: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  tone: z.enum(["green", "ivory", "gold"]).optional(),
  order: z.number().int().optional(),
  published: z.boolean().optional(),
});
export const galleryUpdateSchema = galleryCreateSchema.partial();

export const reorderSchema = z.object({
  order: z
    .array(z.object({ id: z.string().min(1), order: z.number().int() }))
    .min(1, "At least one item is required."),
});

const seoSchema = z
  .object({
    title: z.string().max(70).nullable().optional(),
    description: z.string().max(320).nullable().optional(),
    ogImage: imageSchema,
  })
  .strict()
  .optional();

const iconItemSchema = z.object({
  icon: z.string().max(64),
  title: z.string().max(200),
  body: z.string().max(2000),
}).strict();

const homeSectionsSchema = z.object({
  heroOverline: z.string().max(200).optional(),
  heroHeadingLine1: z.string().max(160).optional(),
  heroHeadingPrefix: z.string().max(80).optional(),
  heroHeadingHighlight: z.string().max(120).optional(),
  heroHeadingLine3: z.string().max(160).optional(),
  heroDescription: z.string().max(2000).optional(),
  heroImage: imageSchema,
  heroStats: z.array(z.object({ value: z.string().nullable(), label: z.string().max(200) }).strict()).max(8).optional(),
  introHeading: z.string().max(300).optional(),
  introBody: z.string().max(4000).optional(),
  introImage: imageSchema,
  focusAreas: z.array(z.string().max(200)).max(12).optional(),
  featuredActivityImage: imageSchema,
  trustPillars: z.array(iconItemSchema).max(12).optional(),
  donateCtaHeading: z.string().max(300).optional(),
  donateCtaBody: z.string().max(2000).optional(),
  donateCtaExamples: z.array(z.object({ amount: z.string().max(80), note: z.string().max(500) }).strict()).max(8).optional(),
}).strict();

const aboutSectionsSchema = z.object({
  heroOverline: z.string().max(200).optional(),
  heroTitle: z.string().max(300).optional(),
  heroLede: z.string().max(2000).optional(),
  storyParagraphs: z.array(z.string().max(4000)).max(12).optional(),
  focusAreas: z.array(iconItemSchema).max(12).optional(),
  values: z.array(iconItemSchema).max(12).optional(),
}).strict();

const pageSectionsSchemas = {
  home: homeSectionsSchema,
  about: aboutSectionsSchema,
  "mission-vision": z.object({
    mission: z.string().max(4000).optional(),
    vision: z.string().max(4000).optional(),
  }).strict(),
};

export function pageUpdateSchemaForSlug(slug) {
  return z
    .object({
      sections: (pageSectionsSchemas[slug] ?? z.never()).optional(),
      seo: seoSchema,
    })
    .strict()
    .refine((body) => body.sections !== undefined || body.seo !== undefined, {
      message: "At least one of sections or seo must be provided.",
    });
}

export const settingsUpdateSchema = z.object({
  contact: z.object({
    phone: z.string().nullable().optional(),
    phoneHref: z.string().nullable().optional(),
    email: z.string().nullable().optional(),
    address: z.string().nullable().optional(),
    hours: z.string().nullable().optional(),
    mapEmbedUrl: z.preprocess(
      (value) => (typeof value === "string" ? value.trim() || null : value),
      z
        .string()
        .url()
        .nullable()
        .optional()
        .refine(
          (value) => {
            if (value === null || value === undefined) return true;
            try {
              const { protocol, hostname } = new URL(value);
              return protocol === "https:" && /(^|\.)google\.com$/.test(hostname);
            } catch {
              // Already flagged by the preceding .url() check — don't also
              // throw here, just let that check's error message surface.
              return true;
            }
          },
          "Map embed URL must be a https://www.google.com/maps/embed… link.",
        ),
    ),
  }),
  socials: z.array(
    z.object({
      label: z.string().min(1).max(80),
      href: z.string().url().refine((value) => value.startsWith("https://"), "Social links must use HTTPS."),
      icon: z.enum(["facebook", "youtube", "linkedin", "instagram"]),
    }).strict(),
  ).max(8).optional(),
  general: z.object({
    companyName: z.string().max(200).nullable().optional(),
    logo: imageSchema,
  }).strict().optional(),
  whatsapp: z.object({
    apiUrl: z.string().max(500).nullable().optional(),
    apiKey: z.string().max(200).nullable().optional(),
    enabled: z.boolean().optional(),
  }).strict().optional(),
});
