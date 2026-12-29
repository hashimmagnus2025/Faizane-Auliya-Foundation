import { z } from "zod";

// Bounds are intentionally generous but finite — stops a client from
// requesting a Razorpay order for ₹0 or an absurd amount due to a bug or
// abuse attempt. Adjust via code review, not env vars (a pricing decision,
// not a deployment-environment one).
export const DONATION_MIN_AMOUNT = 50;
export const DONATION_MAX_AMOUNT = 500000;

export const donationOrderSchema = z.object({
  donorName: z.string().min(1, "Name is required.").max(200),
  donorEmail: z.string().email("A valid email is required.").max(200),
  donorPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{7,20}$/, "A valid phone number is required."),
  amount: z
    .number()
    .int("Amount must be a whole number of rupees.")
    .min(DONATION_MIN_AMOUNT, `Minimum donation amount is ₹${DONATION_MIN_AMOUNT}.`)
    .max(DONATION_MAX_AMOUNT, `Maximum donation amount is ₹${DONATION_MAX_AMOUNT}.`),
  categoryId: z.string().regex(/^[a-f0-9]{24}$/i, "Select a valid donation category."),
  panNumber: z.preprocess(
    (value) => (typeof value === "string" ? value.trim().toUpperCase() || undefined : value),
    z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "Enter a valid PAN number.").optional(),
  ),
  purpose: z.string().max(200).nullable().optional(),
  isAnonymous: z.boolean().optional(),
});

export const donationPledgeSchema = donationOrderSchema;

export const donationCategoryCreateSchema = z.object({
  name: z.string().trim().min(1, "Category name is required.").max(100),
});
export const donationCategoryUpdateSchema = donationCategoryCreateSchema;

export const donationAdminNoteSchema = z.object({
  adminNote: z.string().max(2000).nullable(),
});
