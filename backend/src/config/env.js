import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

/**
 * Validates process.env at startup. The process exits immediately on
 * failure — a backend with an invalid/missing config must never start
 * "successfully" and silently misbehave later.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  // Preprocessed so a missing key (undefined) and an empty string both hit
  // the same .min(1, ...) branch — zod v4 no longer applies a custom
  // "required" message to the undefined case otherwise.
  MONGODB_URI: z.preprocess(
    (val) => (typeof val === "string" ? val : ""),
    z
      .string()
      .min(1, "MONGODB_URI is required.")
      .refine(
        (uri) => uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"),
        "MONGODB_URI must start with mongodb:// or mongodb+srv://",
      ),
  ),
  FRONTEND_URL: z
    .string()
    .url("FRONTEND_URL must be a valid URL.")
    .default("http://localhost:3000"),
  // This API's own public origin — needed to build an absolute URL to a
  // generated file (e.g. a receipt PDF under /uploads) for services like
  // the WhatsApp gateway that require a fetchable link, not raw bytes.
  // Falls back to Vercel's auto-provided domain, then localhost for dev.
  BACKEND_PUBLIC_URL: z
    .string()
    .default("")
    .refine((value) => value === "" || /^https?:\/\//.test(value), "BACKEND_PUBLIC_URL must be a valid URL."),
  // Preprocessed for the same undefined-vs-empty-string reason as
  // MONGODB_URI above. A short/missing secret would make JWTs trivially
  // forgeable, so this is a hard startup failure, not a soft default.
  JWT_SECRET: z.preprocess(
    (val) => (typeof val === "string" ? val : ""),
    z.string().min(32, "JWT_SECRET is required and must be at least 32 characters."),
  ),
  JWT_EXPIRES_IN: z.string().default("1d"),
  // Razorpay is optional at startup — donation routes degrade to 503
  // ("payment gateway not configured") rather than crashing the whole API
  // when these are unset, since donations are one feature among many.
  // Never defaulted to a placeholder value: an empty string here means
  // "not configured", not "insecure default key".
  RAZORPAY_KEY_ID: z
    .string()
    .default("")
    .refine((value) => value === "" || value.startsWith("rzp_test_"), "Only Razorpay TEST MODE keys are allowed."),
  RAZORPAY_KEY_SECRET: z.string().default(""),
  RAZORPAY_WEBHOOK_SECRET: z.string().default(""),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    // Field-level messages only — never echo the offending values, since a
    // misconfigured MONGODB_URI could itself contain credentials.
    const issues = parsed.error.issues.map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`);
    console.error("Invalid environment configuration:");
    console.error(issues.join("\n"));
    process.exit(1);
  }

  return parsed.data;
}

export const env = loadEnv();
