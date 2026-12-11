import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

dotenv.config();

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "g".repeat(32);
process.env.JWT_EXPIRES_IN = "1h";
process.env.FRONTEND_URL = "http://localhost:3000";

const hasRealMongoUri =
  typeof process.env.MONGODB_URI === "string" &&
  (process.env.MONGODB_URI.startsWith("mongodb://") || process.env.MONGODB_URI.startsWith("mongodb+srv://")) &&
  !process.env.MONGODB_URI.includes("cluster.mongodb.net");

describe(
  "Uploads — integration (requires a real MONGODB_URI)",
  { skip: !hasRealMongoUri && "No real MONGODB_URI configured — skipping upload integration tests." },
  () => {
    let app, server, baseUrl, token;
    let moduleDir, deleteFileSafely;
    const createdFilenames = [];

    before(async () => {
      const { connectTestDb, clearTestDb } = await import("./helpers/testDb.js");
      await connectTestDb();
      await clearTestDb();

      const { Admin } = await import("../src/models/Admin.js");
      const { hashPassword, issueSessionToken } = await import("../src/services/auth.service.js");
      const admin = await Admin.create({
        name: "Upload Test Admin",
        email: "upload-test@example.com",
        passwordHash: await hashPassword("whatever-123456"),
        role: "editor",
        isActive: true,
      });
      token = issueSessionToken(admin);

      ({ moduleDir } = await import("../src/config/uploadPaths.js"));
      ({ deleteFileSafely } = await import("../src/services/upload.service.js"));

      const { createApp } = await import("../src/app.js");
      app = createApp();
      server = app.listen(0);
      await new Promise((resolve) => server.once("listening", resolve));
      baseUrl = `http://127.0.0.1:${server.address().port}`;
    });

    after(async () => {
      for (const filename of createdFilenames) {
        await deleteFileSafely("team", filename).catch(() => {});
      }
      await new Promise((resolve) => server.close(resolve));
      const { disconnectTestDb } = await import("./helpers/testDb.js");
      await disconnectTestDb();
    });

    async function validPngBuffer(width = 100, height = 100) {
      return sharp({
        create: { width, height, channels: 3, background: { r: 10, g: 120, b: 80 } },
      })
        .png()
        .toBuffer();
    }

    test("rejects an upload with no Authorization header", async () => {
      const buf = await validPngBuffer();
      const form = new FormData();
      form.append("image", new Blob([buf], { type: "image/png" }), "photo.png");
      const res = await fetch(`${baseUrl}/api/admin/uploads/team`, { method: "POST", body: form });
      assert.equal(res.status, 401);
    });

    test("accepts a genuine PNG and returns a usable URL", async () => {
      const buf = await validPngBuffer(200, 150);
      const form = new FormData();
      form.append("image", new Blob([buf], { type: "image/png" }), "photo.png");
      const res = await fetch(`${baseUrl}/api/admin/uploads/team`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const body = await res.json();
      assert.equal(res.status, 201, JSON.stringify(body));
      assert.equal(body.success, true);
      assert.match(body.data.url, /^\/uploads\/team\/.+\.png$/);
      assert.equal(body.data.width, 200);
      assert.equal(body.data.height, 150);
      createdFilenames.push(body.data.filename);

      const onDisk = path.join(moduleDir("team"), body.data.filename);
      assert.equal(fs.existsSync(onDisk), true, "uploaded file should exist on disk");
    });

    test("serves the uploaded file via the static /uploads route with cross-origin CORP", async () => {
      const buf = await validPngBuffer(50, 50);
      const form = new FormData();
      form.append("image", new Blob([buf], { type: "image/png" }), "photo.png");
      const uploadRes = await fetch(`${baseUrl}/api/admin/uploads/team`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const uploadBody = await uploadRes.json();
      createdFilenames.push(uploadBody.data.filename);

      const fileRes = await fetch(`${baseUrl}${uploadBody.data.url}`);
      assert.equal(fileRes.status, 200);
      assert.equal(fileRes.headers.get("content-type"), "image/png");
      assert.equal(fileRes.headers.get("cross-origin-resource-policy"), "cross-origin");
    });

    test("rejects a non-image file renamed with a .jpg extension (content sniffing catches the spoof)", async () => {
      const fakeBuf = Buffer.from("this is definitely not an image, just plain text pretending to be one");
      const form = new FormData();
      form.append("image", new Blob([fakeBuf], { type: "image/jpeg" }), "fake.jpg");
      const res = await fetch(`${baseUrl}/api/admin/uploads/team`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const body = await res.json();
      assert.equal(res.status, 400);
      assert.equal(body.success, false);

      const filesBefore = fs.readdirSync(moduleDir("team"));
      assert.equal(
        filesBefore.some((f) => f.includes("fake")),
        false,
        "rejected file must not be left on disk under any name",
      );
    });

    test("rejects an SVG file outright", async () => {
      const svgBuf = Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>");
      const form = new FormData();
      form.append("image", new Blob([svgBuf], { type: "image/svg+xml" }), "evil.svg");
      const res = await fetch(`${baseUrl}/api/admin/uploads/team`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      assert.equal(res.status, 400);
    });

    test("rejects a file over the 5 MB limit", async () => {
      const bigBuf = Buffer.alloc(6 * 1024 * 1024, 1);
      const form = new FormData();
      form.append("image", new Blob([bigBuf], { type: "image/png" }), "big.png");
      const res = await fetch(`${baseUrl}/api/admin/uploads/team`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const body = await res.json();
      assert.equal(res.status, 400);
      assert.match(body.error.message, /5 MB/);
    });

    test("rejects an unknown upload module", async () => {
      const buf = await validPngBuffer();
      const form = new FormData();
      form.append("image", new Blob([buf], { type: "image/png" }), "photo.png");
      const res = await fetch(`${baseUrl}/api/admin/uploads/not-a-real-module`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      assert.equal(res.status, 400);
    });

    test("deleteFileSafely refuses a path-traversal attempt", async () => {
      await assert.rejects(() => deleteFileSafely("team", "../../../../etc/passwd"));
    });

    test("deleteFileSafely removes a real file and returns true", async () => {
      const buf = await validPngBuffer();
      const form = new FormData();
      form.append("image", new Blob([buf], { type: "image/png" }), "to-delete.png");
      const uploadRes = await fetch(`${baseUrl}/api/admin/uploads/team`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const { data } = await uploadRes.json();

      const result = await deleteFileSafely("team", data.filename);
      assert.equal(result, true);
      assert.equal(fs.existsSync(path.join(moduleDir("team"), data.filename)), false);
    });

    test("deleteFileSafely returns false for a nonexistent file (no throw)", async () => {
      const result = await deleteFileSafely("team", "does-not-exist.png");
      assert.equal(result, false);
    });
  },
);
