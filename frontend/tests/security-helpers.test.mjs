import assert from "node:assert/strict";
import test from "node:test";
import { isSameOriginRequest } from "../lib/csrf.ts";
import { serializeJsonLd } from "../lib/json-ld.ts";
import { isAllowedUploadModule, isSafeUploadFilename } from "../lib/admin-upload.ts";

test("JSON-LD serialization prevents script-tag breakout and preserves JSON data", () => {
  const address = '</script><script>alert("x")</script>&\u2028';
  const serialized = serializeJsonLd({ address });

  assert.doesNotMatch(serialized, /<\/script/i);
  assert.equal(JSON.parse(serialized).address, address);
});

test("admin mutation origins must exactly match the application origin", () => {
  assert.equal(isSameOriginRequest("https://faf.example", "https://faf.example"), true);
  assert.equal(isSameOriginRequest("https://attacker.faf.example", "https://faf.example"), false);
  assert.equal(isSameOriginRequest(null, "https://faf.example"), false);
});

test("upload BFF accepts only known modules and opaque image filenames", () => {
  assert.equal(isAllowedUploadModule("gallery"), true);
  assert.equal(isAllowedUploadModule("../gallery"), false);
  assert.equal(isAllowedUploadModule("not-a-module"), false);
  assert.equal(isSafeUploadFilename("123e4567-e89b-12d3-a456-426614174000.webp"), true);
  assert.equal(isSafeUploadFilename("../gallery/123e4567-e89b-12d3-a456-426614174000.webp"), false);
  assert.equal(isSafeUploadFilename("123e4567-e89b-12d3-a456-426614174000.svg"), false);
});
