import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

dotenv.config();

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "j".repeat(32);
process.env.JWT_EXPIRES_IN = "1h";
process.env.FRONTEND_URL = "http://localhost:3000";

const hasRealMongoUri =
  typeof process.env.MONGODB_URI === "string" &&
  (process.env.MONGODB_URI.startsWith("mongodb://") || process.env.MONGODB_URI.startsWith("mongodb+srv://")) &&
  !process.env.MONGODB_URI.includes("cluster.mongodb.net");

describe(
  "Admin content CRUD — integration (requires a real MONGODB_URI)",
  { skip: !hasRealMongoUri && "No real MONGODB_URI configured — skipping admin CRUD integration tests." },
  () => {
    let app, server, baseUrl, token;
    let Activity, TeamMember, Gallery, Page, Setting, moduleDir, deleteFileSafely;
    const uploadedFilenames = [];

    async function authedFetch(p, opts = {}) {
      return fetch(`${baseUrl}${p}`, {
        ...opts,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...opts.headers },
      });
    }

    async function uploadTestImage(moduleName, width = 100, height = 100) {
      const buf = await sharp({ create: { width, height, channels: 3, background: { r: 1, g: 2, b: 3 } } })
        .png()
        .toBuffer();
      const form = new FormData();
      form.append("image", new Blob([buf], { type: "image/png" }), "x.png");
      const res = await fetch(`${baseUrl}/api/admin/uploads/${moduleName}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const body = await res.json();
      uploadedFilenames.push({ module: moduleName, filename: body.data.filename });
      return body.data; // { url, filename, width, height }
    }

    before(async () => {
      const { connectTestDb, clearTestDb } = await import("./helpers/testDb.js");
      await connectTestDb();
      await clearTestDb();

      ({ Activity } = await import("../src/models/Activity.js"));
      ({ TeamMember } = await import("../src/models/TeamMember.js"));
      ({ Gallery } = await import("../src/models/Gallery.js"));
      ({ Page } = await import("../src/models/Page.js"));
      ({ Setting } = await import("../src/models/Setting.js"));
      ({ moduleDir } = await import("../src/config/uploadPaths.js"));
      ({ deleteFileSafely } = await import("../src/services/upload.service.js"));

      const { Admin } = await import("../src/models/Admin.js");
      const { hashPassword, issueSessionToken } = await import("../src/services/auth.service.js");
      const admin = await Admin.create({
        name: "CRUD Test Admin",
        email: "crud-test@example.com",
        passwordHash: await hashPassword("whatever-123456"),
        role: "superadmin",
        isActive: true,
      });
      token = issueSessionToken(admin);

      const { createApp } = await import("../src/app.js");
      app = createApp();
      server = app.listen(0);
      await new Promise((resolve) => server.once("listening", resolve));
      baseUrl = `http://127.0.0.1:${server.address().port}`;
    });

    after(async () => {
      for (const { module: m, filename } of uploadedFilenames) {
        await deleteFileSafely(m, filename).catch(() => {});
      }
      await new Promise((resolve) => server.close(resolve));
      const { disconnectTestDb } = await import("./helpers/testDb.js");
      await disconnectTestDb();
    });

    describe("Activities admin CRUD", () => {
      let createdId;

      test("rejects unauthenticated access", async () => {
        const res = await fetch(`${baseUrl}/api/admin/activities`);
        assert.equal(res.status, 401);
      });

      test("creates an activity", async () => {
        const res = await authedFetch("/api/admin/activities", {
          method: "POST",
          body: JSON.stringify({ slug: "test-activity", title: "Test", description: "d", icon: "Heart" }),
        });
        const body = await res.json();
        assert.equal(res.status, 201, JSON.stringify(body));
        createdId = body.data._id;
      });

      test("rejects a duplicate slug", async () => {
        const res = await authedFetch("/api/admin/activities", {
          method: "POST",
          body: JSON.stringify({ slug: "test-activity", title: "Dup", description: "d", icon: "Heart" }),
        });
        assert.equal(res.status, 409);
      });

      test("rejects invalid input (missing title)", async () => {
        const res = await authedFetch("/api/admin/activities", {
          method: "POST",
          body: JSON.stringify({ slug: "no-title", description: "d", icon: "Heart" }),
        });
        assert.equal(res.status, 400);
      });

      test("updates the activity, replacing its image and cleaning up the old file", async () => {
        const img1 = await uploadTestImage("activities");
        let res = await authedFetch(`/api/admin/activities/${createdId}`, {
          method: "PUT",
          body: JSON.stringify({ image: img1 }),
        });
        assert.equal(res.status, 200);

        const img2 = await uploadTestImage("activities");
        res = await authedFetch(`/api/admin/activities/${createdId}`, {
          method: "PUT",
          body: JSON.stringify({ image: img2 }),
        });
        assert.equal(res.status, 200);

        // old image (img1) should have been deleted from disk since nothing references it anymore
        await new Promise((r) => setTimeout(r, 100));
        assert.equal(fs.existsSync(path.join(moduleDir("activities"), img1.filename)), false);
        assert.equal(fs.existsSync(path.join(moduleDir("activities"), img2.filename)), true);
      });

      test("reorders activities", async () => {
        const res = await authedFetch("/api/admin/activities/reorder", {
          method: "PATCH",
          body: JSON.stringify({ order: [{ id: createdId, order: 5 }] }),
        });
        assert.equal(res.status, 200);
        const updated = await Activity.findById(createdId);
        assert.equal(updated.order, 5);
      });

      test("public list excludes this activity until published (it defaults to published:true, so unpublish then check)", async () => {
        await authedFetch(`/api/admin/activities/${createdId}`, {
          method: "PUT",
          body: JSON.stringify({ published: false }),
        });
        const res = await fetch(`${baseUrl}/api/public/activities`);
        const body = await res.json();
        assert.equal(body.data.some((a) => a._id === createdId), false);
      });

      test("deletes the activity and its now-unreferenced image", async () => {
        const fresh = await Activity.findById(createdId);
        const filename = fresh.image.filename;
        const res = await authedFetch(`/api/admin/activities/${createdId}`, { method: "DELETE" });
        assert.equal(res.status, 200);
        assert.equal(await Activity.findById(createdId), null);
        await new Promise((r) => setTimeout(r, 100));
        assert.equal(fs.existsSync(path.join(moduleDir("activities"), filename)), false);
      });

      test("404s when updating a non-existent activity", async () => {
        const res = await authedFetch("/api/admin/activities/507f1f77bcf86cd799439011", {
          method: "PUT",
          body: JSON.stringify({ title: "x" }),
        });
        assert.equal(res.status, 404);
      });
    });

    describe("Team admin CRUD + president exclusivity", () => {
      let id1, id2;

      test("creates two members, first as President", async () => {
        let res = await authedFetch("/api/admin/team", {
          method: "POST",
          body: JSON.stringify({ name: "A", role: "President", isPresident: true }),
        });
        id1 = (await res.json()).data._id;

        res = await authedFetch("/api/admin/team", {
          method: "POST",
          body: JSON.stringify({ name: "B", role: "Member" }),
        });
        id2 = (await res.json()).data._id;

        assert.equal((await TeamMember.findById(id1)).isPresident, true);
      });

      test("setting a second member as President unsets the first", async () => {
        const res = await authedFetch(`/api/admin/team/${id2}`, {
          method: "PUT",
          body: JSON.stringify({ isPresident: true }),
        });
        assert.equal(res.status, 200);
        assert.equal((await TeamMember.findById(id1)).isPresident, false);
        assert.equal((await TeamMember.findById(id2)).isPresident, true);
      });

      test("deleting a member removes it", async () => {
        const res = await authedFetch(`/api/admin/team/${id1}`, { method: "DELETE" });
        assert.equal(res.status, 200);
        assert.equal(await TeamMember.findById(id1), null);
      });
    });

    describe("Gallery admin CRUD + shared-image protection", () => {
      test("refuses to delete an upload still referenced by a Gallery record", async () => {
        const img = await uploadTestImage("gallery");
        const createRes = await authedFetch("/api/admin/gallery", {
          method: "POST",
          body: JSON.stringify({ image: { ...img, alt: "test photo" } }),
        });
        const created = (await createRes.json()).data;

        const deleteRes = await authedFetch(`/api/admin/uploads/gallery/${img.filename}`, { method: "DELETE" });
        assert.equal(deleteRes.status, 409);

        // cleanup for real via the record delete path, which IS allowed since it's the sole owner
        await authedFetch(`/api/admin/gallery/${created._id}`, { method: "DELETE" });
      });

      test("bulk-creates multiple gallery items", async () => {
        const img1 = await uploadTestImage("gallery");
        const img2 = await uploadTestImage("gallery");
        const res = await authedFetch("/api/admin/gallery/bulk", {
          method: "POST",
          body: JSON.stringify({
            items: [
              { image: { ...img1, alt: "one" } },
              { image: { ...img2, alt: "two" } },
            ],
          }),
        });
        const body = await res.json();
        assert.equal(res.status, 201);
        assert.equal(body.data.length, 2);
      });
    });

    describe("Page admin (home/about) + SEO", () => {
      test("creates home page sections on first update (upsert)", async () => {
        const res = await authedFetch("/api/admin/pages/home", {
          method: "PUT",
          body: JSON.stringify({ sections: { heroOverline: "Updated overline" }, seo: { title: "Home SEO" } }),
        });
        const body = await res.json();
        assert.equal(res.status, 200);
        assert.equal(body.data.sections.heroOverline, "Updated overline");
        assert.equal(body.data.seo.title, "Home SEO");
      });

      test("404s for an unknown slug", async () => {
        const res = await authedFetch("/api/admin/pages/not-a-real-slug", {
          method: "PUT",
          body: JSON.stringify({ sections: {} }),
        });
        assert.equal(res.status, 404);
      });

      test("public endpoint reflects the admin update immediately (no rebuild)", async () => {
        const res = await fetch(`${baseUrl}/api/public/pages/home`);
        const body = await res.json();
        assert.equal(body.data.sections.heroOverline, "Updated overline");
      });

      test("rejects unknown page-section fields instead of persisting arbitrary content", async () => {
        const res = await authedFetch("/api/admin/pages/home", {
          method: "PUT",
          body: JSON.stringify({ sections: { unexpectedField: "not allowed" } }),
        });
        assert.equal(res.status, 400);
      });

      test("prevents deleting an upload referenced from a nested page section", async () => {
        const image = await uploadTestImage("team");
        await Page.updateOne({ slug: "home" }, { $set: { "sections.heroImage": { url: image.url } } });

        const blocked = await authedFetch(`/api/admin/uploads/team/${encodeURIComponent(image.filename)}`, {
          method: "DELETE",
        });
        assert.equal(blocked.status, 409);

        await Page.updateOne({ slug: "home" }, { $unset: { "sections.heroImage": 1 } });
        const removed = await authedFetch(`/api/admin/uploads/team/${encodeURIComponent(image.filename)}`, {
          method: "DELETE",
        });
        assert.equal(removed.status, 200);
      });

      test("allows SEO metadata updates on additional public routes", async () => {
        const res = await authedFetch("/api/admin/pages/activities", {
          method: "PUT",
          body: JSON.stringify({ seo: { title: "Activities test title" } }),
        });
        const body = await res.json();
        assert.equal(res.status, 200, JSON.stringify(body));
        const publicRes = await fetch(`${baseUrl}/api/public/pages/activities`);
        const publicBody = await publicRes.json();
        assert.equal(publicBody.data.seo.title, "Activities test title");
      });
    });

    describe("Settings admin (contact info)", () => {
      test("updates contact settings", async () => {
        const res = await authedFetch("/api/admin/settings", {
          method: "PUT",
          body: JSON.stringify({
            contact: { phone: "999", email: "x@y.com", hours: null },
            socials: [{ label: "Foundation Facebook", href: "https://facebook.com/example", icon: "facebook" }],
          }),
        });
        assert.equal(res.status, 200);
        const pub = await (await fetch(`${baseUrl}/api/public/settings`)).json();
        assert.equal(pub.data.contact.phone, "999");
        assert.equal(pub.data.socials[0].href, "https://facebook.com/example");
      });

      test("rejects insecure social profile URLs", async () => {
        const res = await authedFetch("/api/admin/settings", {
          method: "PUT",
          body: JSON.stringify({
            contact: {},
            socials: [{ label: "Unsafe", href: "http://example.com", icon: "facebook" }],
          }),
        });
        assert.equal(res.status, 400);
      });
    });
  },
);
