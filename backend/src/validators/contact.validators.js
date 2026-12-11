import { z } from "zod";

export const contactSubmissionCreateSchema = z.object({
  name: z.string().min(1, "Name is required.").max(200),
  email: z.string().email("A valid email is required.").max(200),
  phone: z.string().max(30).nullable().optional(),
  subject: z.string().max(200).nullable().optional(),
  message: z.string().min(1, "Message is required.").max(5000),
});

export const contactSubmissionStatusSchema = z.object({
  status: z.enum(["new", "read", "archived"]),
});
