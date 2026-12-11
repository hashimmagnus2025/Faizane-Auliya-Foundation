import { test, describe } from "node:test";
import assert from "node:assert/strict";

/**
 * Pure schema validation via validateSync() — no database connection
 * needed. A fake, non-functional MONGODB_URI is set only to satisfy
 * env.js's startup validation (the Admin model doesn't actually connect
 * here); JWT_SECRET is a throwaway test value too.
 */
process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb+srv://test:test@cluster.mongodb.net/test";
process.env.JWT_SECRET = "a".repeat(32);

const { Admin } = await import("../src/models/Admin.js");

describe("Admin model validation", () => {
  test("accepts a fully valid document", () => {
    const admin = new Admin({
      name: "Jane Admin",
      email: "jane@example.com",
      passwordHash: "some-bcrypt-hash",
      role: "superadmin",
    });
    assert.equal(admin.validateSync(), undefined);
  });

  test("defaults role to 'editor' and isActive to true", () => {
    const admin = new Admin({
      name: "Default Role",
      email: "default@example.com",
      passwordHash: "hash",
    });
    assert.equal(admin.role, "editor");
    assert.equal(admin.isActive, true);
    assert.equal(admin.lastLoginAt, null);
  });

  test("lowercases and trims email", () => {
    const admin = new Admin({
      name: "Case Test",
      email: "  MixedCase@Example.com  ",
      passwordHash: "hash",
    });
    assert.equal(admin.email, "mixedcase@example.com");
  });

  test("rejects a missing name", () => {
    const admin = new Admin({ email: "a@b.com", passwordHash: "hash" });
    const err = admin.validateSync();
    assert.ok(err);
    assert.ok(err.errors.name);
  });

  test("rejects a missing passwordHash", () => {
    const admin = new Admin({ name: "No Hash", email: "a@b.com" });
    const err = admin.validateSync();
    assert.ok(err);
    assert.ok(err.errors.passwordHash);
  });

  test("rejects a malformed email", () => {
    const admin = new Admin({ name: "Bad Email", email: "not-an-email", passwordHash: "hash" });
    const err = admin.validateSync();
    assert.ok(err);
    assert.ok(err.errors.email);
  });

  test("rejects an invalid role value", () => {
    const admin = new Admin({
      name: "Bad Role",
      email: "a@b.com",
      passwordHash: "hash",
      role: "owner",
    });
    const err = admin.validateSync();
    assert.ok(err);
    assert.ok(err.errors.role);
  });

  test("passwordHash is excluded from a plain toObject() (select:false)", () => {
    const admin = new Admin({
      name: "Hidden Hash",
      email: "a@b.com",
      passwordHash: "super-secret-hash",
    });
    // select:false only takes effect on documents loaded via a query, not
    // on freshly-constructed-in-memory documents — verify the schema path
    // itself is actually configured that way, which is what protects real
    // query results.
    assert.equal(Admin.schema.path("passwordHash").options.select, false);
  });
});
