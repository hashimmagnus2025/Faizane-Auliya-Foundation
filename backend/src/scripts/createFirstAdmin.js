import { z } from "zod";
import "../config/env.js"; // validates NODE_ENV/MONGODB_URI/JWT_SECRET before anything else runs
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { bootstrapSuperAdmin } from "../services/bootstrap.service.js";

/**
 * One-time Super Admin bootstrap. Run manually: `npm run bootstrap:admin`.
 * Reads ADMIN_BOOTSTRAP_EMAIL / ADMIN_BOOTSTRAP_PASSWORD (and optional
 * ADMIN_BOOTSTRAP_NAME) from the environment — never hardcoded, never
 * logged. The actual duplicate-prevention and creation logic lives in
 * services/bootstrap.service.js (unit-tested against an isolated test
 * database); this script is just the CLI wrapper that owns the real
 * database connection.
 */
const bootstrapSchema = z.object({
  name: z.string().min(1).default("Super Admin"),
  email: z.string().min(1, "ADMIN_BOOTSTRAP_EMAIL is required.").email("ADMIN_BOOTSTRAP_EMAIL is not a valid email."),
  password: z
    .string()
    .min(12, "ADMIN_BOOTSTRAP_PASSWORD must be at least 12 characters."),
});

async function main() {
  const parsed = bootstrapSchema.safeParse({
    name: process.env.ADMIN_BOOTSTRAP_NAME,
    email: process.env.ADMIN_BOOTSTRAP_EMAIL,
    password: process.env.ADMIN_BOOTSTRAP_PASSWORD,
  });

  if (!parsed.success) {
    console.error("Cannot bootstrap admin — invalid configuration:");
    for (const issue of parsed.error.issues) {
      console.error(`  - ${issue.path.join(".") || "value"}: ${issue.message}`);
    }
    process.exitCode = 1;
    return;
  }

  await connectDatabase();

  try {
    const result = await bootstrapSuperAdmin(parsed.data);

    if (!result.created) {
      console.error(
        `Refusing to bootstrap: ${result.existingCount} Admin account(s) already exist. ` +
          "This script only ever creates the first one.",
      );
      process.exitCode = 1;
      return;
    }

    console.log("Super Admin created successfully.");
    console.log(`  id:    ${result.admin._id}`);
    console.log(`  name:  ${result.admin.name}`);
    console.log(`  email: ${result.admin.email}`);
    console.log(`  role:  ${result.admin.role}`);
    // Password/hash intentionally never printed.
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error("Bootstrap failed:", err.message);
  process.exitCode = 1;
});
