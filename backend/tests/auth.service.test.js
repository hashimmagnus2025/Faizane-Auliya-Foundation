import { test, describe } from "node:test";
import assert from "node:assert/strict";

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb+srv://test:test@cluster.mongodb.net/test";
process.env.JWT_SECRET = "b".repeat(32);
process.env.JWT_EXPIRES_IN = "1h";

const { hashPassword, verifyPassword, issueSessionToken, verifySessionToken, toSafeAdmin } = await import(
  "../src/services/auth.service.js"
);

describe("Password hashing", () => {
  test("hashPassword produces a bcrypt hash distinct from the plaintext", async () => {
    const hash = await hashPassword("correct horse battery staple");
    assert.notEqual(hash, "correct horse battery staple");
    assert.match(hash, /^\$2[aby]\$/);
  });

  test("verifyPassword returns true for the correct password", async () => {
    const hash = await hashPassword("my-password-123");
    assert.equal(await verifyPassword("my-password-123", hash), true);
  });

  test("verifyPassword returns false for the wrong password", async () => {
    const hash = await hashPassword("my-password-123");
    assert.equal(await verifyPassword("wrong-password", hash), false);
  });

  test("two hashes of the same password are not identical (salted)", async () => {
    const [h1, h2] = await Promise.all([hashPassword("same-input"), hashPassword("same-input")]);
    assert.notEqual(h1, h2);
  });
});

describe("Session tokens", () => {
  const fakeAdmin = { _id: { toString: () => "507f1f77bcf86cd799439011" } };

  test("issueSessionToken + verifySessionToken round-trip the admin id", () => {
    const token = issueSessionToken(fakeAdmin);
    const payload = verifySessionToken(token);
    assert.equal(payload.sub, "507f1f77bcf86cd799439011");
  });

  test("verifySessionToken throws on a tampered token", () => {
    const token = issueSessionToken(fakeAdmin);
    const tampered = token.slice(0, -2) + "xx";
    assert.throws(() => verifySessionToken(tampered));
  });

  test("verifySessionToken throws on a token signed with a different secret", async () => {
    const jwt = (await import("jsonwebtoken")).default;
    const foreignToken = jwt.sign({ sub: "x" }, "a-completely-different-secret-value");
    assert.throws(() => verifySessionToken(foreignToken));
  });

  test("issued token does not embed role or email (re-checked fresh from DB on every request)", () => {
    const token = issueSessionToken(fakeAdmin);
    const payload = verifySessionToken(token);
    assert.equal(payload.role, undefined);
    assert.equal(payload.email, undefined);
  });
});

describe("toSafeAdmin", () => {
  test("never includes passwordHash, even if present on the source object", () => {
    const admin = {
      _id: { toString: () => "id1" },
      name: "Test",
      email: "t@example.com",
      role: "editor",
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      passwordHash: "should-never-appear",
    };
    const safe = toSafeAdmin(admin);
    assert.equal("passwordHash" in safe, false);
    assert.equal(safe.id, "id1");
  });
});
