import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";

/**
 * These tests exercise the real Express app (src/app.js) over an actual
 * HTTP listener on an ephemeral port — but mongoose.connect() is never
 * called anywhere in this file, so no network connection to MongoDB is
 * attempted. isDatabaseConnected() therefore reports "disconnected" for
 * the whole suite, which is the correct, honest state right now (no real
 * Atlas string has been supplied yet) — the /api/health "connected" case
 * is explicitly NOT covered here; see the final report.
 *
 * MONGODB_URI below is a fake, syntactically-valid placeholder only (never
 * a real credential) — needed purely to satisfy env.js's Zod validation so
 * the app module can be constructed at all.
 */
process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb+srv://test:test@cluster.mongodb.net/test";
process.env.FRONTEND_URL = "http://localhost:3000";
process.env.JWT_SECRET = "e".repeat(32);

const { createApp } = await import("../src/app.js");

let server;
let baseUrl;

before(async () => {
  const app = createApp();
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

describe("GET /api/health", () => {
  test("reports database:disconnected and HTTP 503 (no live MongoDB connection in this process)", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 503);
    assert.equal(body.success, false);
    assert.equal(body.data.server, "healthy");
    assert.equal(body.data.database, "disconnected");
  });

  test("response never includes a URI, credential, or stack trace field", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const text = await res.text();
    assert.doesNotMatch(text, /mongodb(\+srv)?:\/\//i);
    assert.doesNotMatch(text, /password/i);
    assert.doesNotMatch(text, /stack/i);
  });
});

describe("Unknown routes", () => {
  test("GET /api/does-not-exist returns 404 with a consistent error envelope", async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.error.code, "NOT_FOUND");
  });

  test("GET / (no /api prefix) also returns 404, not a framework default page", async () => {
    const res = await fetch(`${baseUrl}/`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.equal(body.success, false);
  });
});

describe("Malformed JSON handling", () => {
  test("POST with invalid JSON body returns 400 MALFORMED_JSON, not a 500 or a stack trace", async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ this is not valid json",
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.error.code, "MALFORMED_JSON");
    assert.ok(!("stack" in body.error));
  });
});

describe("Security headers and CORS", () => {
  test("Helmet security headers are present", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.ok(res.headers.get("x-content-type-options"));
    assert.equal(res.headers.get("x-powered-by"), null); // helmet removes this
  });

  test("CORS allows the configured FRONTEND_URL origin", async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: "http://localhost:3000" },
    });
    assert.equal(res.headers.get("access-control-allow-origin"), "http://localhost:3000");
  });

  test("CORS rejects a different origin", async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: "http://evil.example.com" },
    });
    assert.notEqual(res.headers.get("access-control-allow-origin"), "http://evil.example.com");
  });
});
