import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// pathToFileURL is required on Windows — a raw "D:/..." string is not a
// valid ESM import specifier (the loader only accepts file:// URLs for
// absolute Windows paths).
const envJsUrl = pathToFileURL(path.join(__dirname, "..", "src", "config", "env.js")).href;

/**
 * Every case here runs the real src/config/env.js in a fresh subprocess with
 * a fully-controlled, synthetic environment:
 *   - cwd is a tmp dir with no .env file, so dotenv.config() picks up
 *     nothing from disk — the subprocess sees exactly the env vars below.
 *   - MONGODB_URI values here are fake/syntactically-valid placeholders
 *     only (e.g. "mongodb+srv://test:test@cluster.mongodb.net/test") —
 *     never the user's real Atlas string, and no real network connection
 *     is attempted by importing env.js alone (that only happens in
 *     database.js's connectDatabase()).
 *   - The child script only prints booleans/safe derived fields, never the
 *     MONGODB_URI value itself, even for the "valid" case.
 */
async function runEnvCheck(envVars, { printFields = [] } = {}) {
  const script = `
    import { env } from ${JSON.stringify(envJsUrl)};
    const safe = {};
    for (const f of ${JSON.stringify(printFields)}) safe[f] = env[f];
    console.log(JSON.stringify({ ok: true, safe }));
  `;
  try {
    const { stdout } = await execFileAsync(
      process.execPath,
      ["--input-type=module", "-e", script],
      { cwd: os.tmpdir(), env: { ...envVars, PATH: process.env.PATH } },
    );
    return { exitCode: 0, stdout, stderr: "" };
  } catch (err) {
    return { exitCode: err.code ?? 1, stdout: err.stdout ?? "", stderr: err.stderr ?? "" };
  }
}

describe("env.js — Zod environment validation (subprocess-isolated)", () => {
  test("rejects a missing MONGODB_URI with a clear, non-leaking message", async () => {
    const { exitCode, stderr } = await runEnvCheck({ NODE_ENV: "test" });
    assert.equal(exitCode, 1);
    assert.match(stderr, /MONGODB_URI is required/);
  });

  test("rejects an invalid MONGODB_URI scheme", async () => {
    const { exitCode, stderr } = await runEnvCheck({
      NODE_ENV: "test",
      MONGODB_URI: "postgres://not-a-mongo-uri",
    });
    assert.equal(exitCode, 1);
    assert.match(stderr, /must start with mongodb/);
  });

  test("rejects an invalid NODE_ENV value", async () => {
    const { exitCode, stderr } = await runEnvCheck({
      NODE_ENV: "staging",
      MONGODB_URI: "mongodb+srv://test:test@cluster.mongodb.net/test",
    });
    assert.equal(exitCode, 1);
    assert.match(stderr, /NODE_ENV/);
  });

  test("rejects an invalid FRONTEND_URL value", async () => {
    const { exitCode, stderr } = await runEnvCheck({
      NODE_ENV: "test",
      MONGODB_URI: "mongodb+srv://test:test@cluster.mongodb.net/test",
      FRONTEND_URL: "not-a-url",
    });
    assert.equal(exitCode, 1);
    assert.match(stderr, /FRONTEND_URL/);
  });

  test("accepts a syntactically-valid mongodb+srv:// URI and applies defaults", async () => {
    const { exitCode, stdout, stderr } = await runEnvCheck(
      {
        NODE_ENV: "test",
        MONGODB_URI: "mongodb+srv://test:test@cluster.mongodb.net/test",
        JWT_SECRET: "d".repeat(32),
      },
      { printFields: ["PORT", "FRONTEND_URL", "NODE_ENV", "JWT_EXPIRES_IN"] },
    );
    assert.equal(exitCode, 0, stderr);
    const parsed = JSON.parse(stdout);
    assert.equal(parsed.safe.PORT, 5000); // default applied
    assert.equal(parsed.safe.FRONTEND_URL, "http://localhost:3000"); // default applied
    assert.equal(parsed.safe.NODE_ENV, "test");
    assert.equal(parsed.safe.JWT_EXPIRES_IN, "1d"); // default applied
  });

  test("accepts a plain mongodb:// URI (non-SRV form)", async () => {
    const { exitCode, stderr } = await runEnvCheck({
      NODE_ENV: "test",
      MONGODB_URI: "mongodb://localhost:27017/test",
      JWT_SECRET: "d".repeat(32),
    });
    assert.equal(exitCode, 0, stderr);
  });

  test("honors an explicit PORT override", async () => {
    const { exitCode, stdout, stderr } = await runEnvCheck(
      {
        NODE_ENV: "test",
        MONGODB_URI: "mongodb+srv://test:test@cluster.mongodb.net/test",
        JWT_SECRET: "d".repeat(32),
        PORT: "7777",
      },
      { printFields: ["PORT"] },
    );
    assert.equal(exitCode, 0, stderr);
    assert.equal(JSON.parse(stdout).safe.PORT, 7777);
  });

  test("rejects a missing JWT_SECRET", async () => {
    const { exitCode, stderr } = await runEnvCheck({
      NODE_ENV: "test",
      MONGODB_URI: "mongodb+srv://test:test@cluster.mongodb.net/test",
    });
    assert.equal(exitCode, 1);
    assert.match(stderr, /JWT_SECRET is required/);
  });

  test("rejects a JWT_SECRET shorter than 32 characters", async () => {
    const { exitCode, stderr } = await runEnvCheck({
      NODE_ENV: "test",
      MONGODB_URI: "mongodb+srv://test:test@cluster.mongodb.net/test",
      JWT_SECRET: "too-short",
    });
    assert.equal(exitCode, 1);
    assert.match(stderr, /JWT_SECRET is required and must be at least 32/);
  });

  test("honors an explicit JWT_EXPIRES_IN override", async () => {
    const { exitCode, stdout, stderr } = await runEnvCheck(
      {
        NODE_ENV: "test",
        MONGODB_URI: "mongodb+srv://test:test@cluster.mongodb.net/test",
        JWT_SECRET: "d".repeat(32),
        JWT_EXPIRES_IN: "12h",
      },
      { printFields: ["JWT_EXPIRES_IN"] },
    );
    assert.equal(exitCode, 0, stderr);
    assert.equal(JSON.parse(stdout).safe.JWT_EXPIRES_IN, "12h");
  });
});
