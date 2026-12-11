import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import dotenv from "dotenv";

// Loads backend/.env into process.env for THIS file — needed before the
// hasRealMongoUri check below, since nothing else has run dotenv yet at
// this point in a fresh test-runner subprocess. Never overrides a value
// already set on process.env (dotenv's default behavior).
dotenv.config();

/**
 * Full integration suite against a real Express app + a real (but
 * isolated) MongoDB database — `faizane_auliya_foundation_test` on your
 * existing Atlas cluster, never the real `faizane_auliya_foundation` data.
 * Automatically skipped with a clear message if MONGODB_URI isn't set.
 */
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "c".repeat(32);
process.env.JWT_EXPIRES_IN = "1h";
process.env.FRONTEND_URL = "http://localhost:3000";

const hasRealMongoUri =
  typeof process.env.MONGODB_URI === "string" &&
  (process.env.MONGODB_URI.startsWith("mongodb://") || process.env.MONGODB_URI.startsWith("mongodb+srv://")) &&
  !process.env.MONGODB_URI.includes("cluster.mongodb.net"); // excludes the fake placeholder used by other test files

describe("Admin auth — integration (requires a real MONGODB_URI)", { skip: !hasRealMongoUri && "No real MONGODB_URI configured — skipping DB-backed auth integration tests." }, () => {
  let app, server, baseUrl;
  let connectTestDb, clearTestDb, disconnectTestDb;
  let Admin, hashPassword, bootstrapSuperAdmin;

  before(async () => {
    ({ connectTestDb, clearTestDb, disconnectTestDb } = await import("./helpers/testDb.js"));
    await connectTestDb();
    ({ Admin } = await import("../src/models/Admin.js"));
    ({ hashPassword } = await import("../src/services/auth.service.js"));
    ({ bootstrapSuperAdmin } = await import("../src/services/bootstrap.service.js"));

    const { createApp } = await import("../src/app.js");
    app = createApp();
    server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await disconnectTestDb();
  });

  describe("POST /api/auth/login", () => {
    let activeAdmin, inactiveAdmin;

    before(async () => {
      await clearTestDb();
      activeAdmin = await Admin.create({
        name: "Active Admin",
        email: "active@example.com",
        passwordHash: await hashPassword("correct-password-123"),
        role: "editor",
        isActive: true,
      });
      inactiveAdmin = await Admin.create({
        name: "Inactive Admin",
        email: "inactive@example.com",
        passwordHash: await hashPassword("correct-password-123"),
        role: "editor",
        isActive: false,
      });
    });

    test("succeeds with correct credentials and returns a token + safe profile", async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "active@example.com", password: "correct-password-123" }),
      });
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.equal(typeof body.data.token, "string");
      assert.equal(body.data.admin.email, "active@example.com");
      assert.equal("passwordHash" in body.data.admin, false);
      assert.equal(JSON.stringify(body).includes("passwordHash"), false);
    });

    test("fails with the wrong password — generic message", async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "active@example.com", password: "wrong-password" }),
      });
      const body = await res.json();
      assert.equal(res.status, 401);
      assert.equal(body.error.message, "Invalid email or password.");
    });

    test("fails for an unknown email — same generic message (no enumeration)", async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "nobody@example.com", password: "whatever-123" }),
      });
      const body = await res.json();
      assert.equal(res.status, 401);
      assert.equal(body.error.message, "Invalid email or password.");
    });

    test("fails for a deactivated admin, even with the correct password", async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "inactive@example.com", password: "correct-password-123" }),
      });
      const body = await res.json();
      assert.equal(res.status, 401);
      assert.equal(body.error.message, "Invalid email or password.");
    });

    test("fails validation with missing fields (400, not 401)", async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "" }),
      });
      const body = await res.json();
      assert.equal(res.status, 400);
      assert.equal(body.success, false);
    });

    test("rejects malformed email format with a validation error", async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "not-an-email", password: "something-123" }),
      });
      assert.equal(res.status, 400);
    });

    test("void unused var warning guard", () => {
      // activeAdmin/inactiveAdmin are used for seeding only; referenced
      // here so linters/test runners don't flag them as unused.
      assert.ok(activeAdmin && inactiveAdmin);
    });
  });

  describe("GET /api/auth/me", () => {
    let token, admin;

    before(async () => {
      await clearTestDb();
      admin = await Admin.create({
        name: "Me Admin",
        email: "me@example.com",
        passwordHash: await hashPassword("correct-password-123"),
        role: "editor",
        isActive: true,
      });
      const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "me@example.com", password: "correct-password-123" }),
      });
      ({ data: { token } } = await loginRes.json());
    });

    test("returns 401 with no Authorization header", async () => {
      const res = await fetch(`${baseUrl}/api/auth/me`);
      assert.equal(res.status, 401);
    });

    test("returns 401 with a garbage token", async () => {
      const res = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Authorization: "Bearer not-a-real-token" },
      });
      assert.equal(res.status, 401);
    });

    test("returns 200 with the admin's safe profile for a valid token", async () => {
      const res = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.admin.email, "me@example.com");
      assert.equal("passwordHash" in body.data.admin, false);
    });

    test("returns 401 once the admin is deactivated, even with a still-valid token", async () => {
      await Admin.updateOne({ _id: admin._id }, { isActive: false });
      const res = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(res.status, 401);
    });
  });

  describe("POST /api/auth/logout", () => {
    test("returns 200 success (stateless — nothing server-side to invalidate)", async () => {
      const res = await fetch(`${baseUrl}/api/auth/logout`, { method: "POST" });
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.success, true);
    });
  });

  describe("Bootstrap duplicate prevention", () => {
    before(async () => {
      await clearTestDb();
    });

    test("creates the first Super Admin when none exist", async () => {
      const result = await bootstrapSuperAdmin({
        name: "First Super",
        email: "super@example.com",
        password: "a-strong-password-123",
      });
      assert.equal(result.created, true);
      assert.equal(result.admin.role, "superadmin");
    });

    test("refuses to create a second admin once one exists", async () => {
      const result = await bootstrapSuperAdmin({
        name: "Second Super",
        email: "super2@example.com",
        password: "another-strong-password-123",
      });
      assert.equal(result.created, false);
      assert.equal(result.reason, "admin_exists");
      const count = await Admin.countDocuments({});
      assert.equal(count, 1, "no second admin document should have been created");
    });
  });

  // Must run last: loginRateLimiter is a module-level singleton shared by
  // every createApp() instance (keyed by IP), so exhausting its budget here
  // would otherwise break any later test in this file that needs to log in.
  describe("Login rate limiting", () => {
    test("returns 429 within 10 rapid login attempts from the same IP", async () => {
      let sawRateLimit = false;
      for (let i = 0; i < 10; i++) {
        const res = await fetch(`${baseUrl}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: "whoever@example.com", password: "wrong" }),
        });
        if (res.status === 429) {
          sawRateLimit = true;
          break;
        }
      }
      assert.equal(sawRateLimit, true, "expected a 429 within 10 rapid login attempts");
    });
  });
});
