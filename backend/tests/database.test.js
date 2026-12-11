import { test, describe } from "node:test";
import assert from "node:assert/strict";

/**
 * Proves "the server does not silently start without MongoDB" — using a
 * syntactically-valid but deliberately unreachable host (the .invalid TLD
 * is reserved by RFC 2606 to never resolve), never a real Atlas string.
 * database.js's 8s serverSelectionTimeoutMS keeps this fast instead of
 * waiting on mongoose's ~30s default.
 *
 * This does NOT test a successful Atlas connection — that remains pending
 * until a real MONGODB_URI is supplied; see the final report.
 */
process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb://this-host-does-not-exist.invalid:27017/test";
process.env.FRONTEND_URL = "http://localhost:3000";
process.env.JWT_SECRET = "f".repeat(32);

const { connectDatabase, isDatabaseConnected } = await import("../src/config/database.js");

describe("connectDatabase() against an unreachable host", () => {
  test("rejects within the bounded timeout instead of hanging or resolving silently", async (t) => {
    t.diagnostic("Timeout budget: serverSelectionTimeoutMS (8s) + margin.");
    await assert.rejects(() => connectDatabase());
  });

  test("isDatabaseConnected() is false after a failed connection attempt", () => {
    assert.equal(isDatabaseConnected(), false);
  });
}, { timeout: 15000 });
