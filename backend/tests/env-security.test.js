import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("backend startup rejects Razorpay live-mode key IDs without echoing the key", () => {
  const result = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", 'import("./src/config/env.js")'],
    {
      cwd: backendRoot,
      encoding: "utf8",
      env: {
        ...process.env,
        NODE_ENV: "test",
        MONGODB_URI: "mongodb://127.0.0.1:27017/faf-env-test",
        JWT_SECRET: "a".repeat(48),
        RAZORPAY_KEY_ID: "rzp_live_never-allowed",
        RAZORPAY_KEY_SECRET: "test-secret",
      },
    },
  );

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Only Razorpay TEST MODE keys are allowed/);
  assert.doesNotMatch(result.stderr, /rzp_live_never-allowed/);
});
