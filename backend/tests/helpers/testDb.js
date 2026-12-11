import mongoose from "mongoose";
import dotenv from "dotenv";

// Ensures MONGODB_URI is available from the real .env even if a test file
// imports this helper without ever importing src/config/env.js. Idempotent
// and never overrides a value a test has already set on process.env.
dotenv.config();

/**
 * Builds a connection string pointing at a dedicated
 * `faizane_auliya_foundation_test` database on the SAME cluster as the
 * real MONGODB_URI — never the real `faizane_auliya_foundation` data.
 * Never logs the resulting URI (it still contains the real credentials).
 */
export function buildTestUri(realUri) {
  // Replaces whatever is between the last "/" and "?"/end with the test db
  // name, handling both "...mongodb.net/dbname?query" and
  // "...mongodb.net/dbname" (no query string) forms.
  return realUri.replace(/\/([^/?]*)(\?|$)/, "/faizane_auliya_foundation_test$2");
}

let connected = false;

export async function connectTestDb() {
  const realUri = process.env.MONGODB_URI;
  if (!realUri) {
    throw new Error("MONGODB_URI is not set — cannot run database-backed tests.");
  }
  if (connected) return;
  await mongoose.connect(buildTestUri(realUri), { serverSelectionTimeoutMS: 8000 });
  connected = true;
}

export async function clearTestDb() {
  if (!connected) return;
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((c) => c.deleteMany({})));
}

export async function disconnectTestDb() {
  if (!connected) return;
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  connected = false;
}
