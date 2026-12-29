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

export const testimonialCreateSchema = z.object({
  name: z.string().min(1, "Name is required."),
  role: z.string().nullable().optional(),
  quote: z.string().min(1, "Quote is required."),
  photo: imageSchema,
  order: z.number().int().optional(),
  published: z.boolean().optional(),
});
export const testimonialUpdateSchema = testimonialCreateSchema.partial();

export const impactStatCreateSchema = z.object({
  value: z.string().min(1, "Value is required."),
  label: z.string().min(1, "Label is required."),
  icon: z.string().nullable().optional(),
  source: z.string().nullable().optional(),
  order: z.number().int().optional(),
  published: z.boolean().optional(),
});
export const impactStatUpdateSchema = impactStatCreateSchema.partial();

export const pressReleaseCreateSchema = z.object({
  slug: z
    .string()
    .min(1, "Slug is required.")
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers and hyphens."),
  title: z.string().min(1, "Title is required."),
  excerpt: z.string().min(1, "Excerpt is required."),
  body: z.string().nullable().optional(),
  date: z.coerce.date(),
  image: imageSchema,
  order: z.number().int().optional(),
  published: z.boolean().optional(),
});
export const pressReleaseUpdateSchema = pressReleaseCreateSchema.partial();

export const schemeCreateSchema = z.object({
  slug: z
    .string()
    .min(1, "Slug is required.")
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers and hyphens."),
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
  icon: z.string().nullable().optional(),
  reach: z.string().nullable().optional(),
  image: imageSchema,
  benefits: z.array(z.string()).optional(),
  order: z.number().int().optional(),
  published: z.boolean().optional(),
});
export const schemeUpdateSchema = schemeCreateSchema.partial();
