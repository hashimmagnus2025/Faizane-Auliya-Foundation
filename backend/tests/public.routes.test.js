import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import dotenv from "dotenv";

dotenv.config();

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "i".repeat(32);
process.env.JWT_EXPIRES_IN = "1h";
process.env.FRONTEND_URL = "http://localhost:3000";

const hasRealMongoUri =
  typeof process.env.MONGODB_URI === "string" &&
  (process.env.MONGODB_URI.startsWith("mongodb://") || process.env.MONGODB_URI.startsWith("mongodb+srv://")) &&
  !process.env.MONGODB_URI.includes("cluster.mongodb.net");

describe(
  "Public content API — integration (requires a real MONGODB_URI)",
  { skip: !hasRealMongoUri && "No real MONGODB_URI configured — skipping public API integration tests." },
  () => {
    let app, server, baseUrl;
    let Activity, TeamMember, Gallery, Page, Setting;

    before(async () => {
      const { connectTestDb, clearTestDb } = await import("./helpers/testDb.js");
      await connectTestDb();
      await clearTestDb();

      ({ Activity } = await import("../src/models/Activity.js"));
      ({ TeamMember } = await import("../src/models/TeamMember.js"));
      ({ Gallery } = await import("../src/models/Gallery.js"));
      ({ Page } = await import("../src/models/Page.js"));
      ({ Setting } = await import("../src/models/Setting.js"));

      await Activity.create([
        { slug: "b-second", title: "B", description: "d", icon: "Heart", order: 1, published: true },
        { slug: "a-first", title: "A", description: "d", icon: "Heart", order: 0, published: true },
        { slug: "c-hidden", title: "C", description: "d", icon: "Heart", order: 2, published: false },
      ]);
      await TeamMember.create([
        { name: "President", role: "President", isPresident: true, order: 0, published: true },
        { name: "Hidden Member", role: "Member", order: 1, published: false },
      ]);
      await Gallery.create([
        { image: { url: "/uploads/gallery/a.jpg", filename: "a.jpg", alt: "a" }, order: 0, published: true },
        { image: { url: "/uploads/gallery/b.jpg", filename: "b.jpg", alt: "b" }, order: 1, published: false },
      ]);
      await Page.create({ slug: "home", sections: { heroOverline: "Test overline" } });
      await Setting.create({ key: "global", contact: { phone: "123", email: "a@b.com", hours: null } });

      const { createApp } = await import("../src/app.js");
      app = createApp();
      server = app.listen(0);
      await new Promise((resolve) => server.once("listening", resolve));
      baseUrl = `http://127.0.0.1:${server.address().port}`;
    });

    after(async () => {
      await new Promise((resolve) => server.close(resolve));
      const { disconnectTestDb } = await import("./helpers/testDb.js");
      await disconnectTestDb();
    });

    test("GET /api/public/activities returns only published, sorted by order, no auth required", async () => {
      const res = await fetch(`${baseUrl}/api/public/activities`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.length, 2);
      assert.deepEqual(body.data.map((a) => a.slug), ["a-first", "b-second"]);
    });

    test("GET /api/public/team returns only published members", async () => {
      const res = await fetch(`${baseUrl}/api/public/team`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.length, 1);
      assert.equal(body.data[0].name, "President");
    });

    test("GET /api/public/gallery returns only published images", async () => {
      const res = await fetch(`${baseUrl}/api/public/gallery`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.length, 1);
      assert.equal(body.data[0].image.url, "/uploads/gallery/a.jpg");
    });

    test("GET /api/public/pages/home returns the seeded page", async () => {
      const res = await fetch(`${baseUrl}/api/public/pages/home`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.sections.heroOverline, "Test overline");
    });

    test("GET /api/public/pages/about (not yet created) returns success with null data, not an error", async () => {
      const res = await fetch(`${baseUrl}/api/public/pages/about`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data, null);
    });

    test("GET /api/public/pages/not-a-real-slug returns 404", async () => {
      const res = await fetch(`${baseUrl}/api/public/pages/not-a-real-slug`);
      assert.equal(res.status, 404);
    });

    test("GET /api/public/settings returns the contact sub-object", async () => {
      const res = await fetch(`${baseUrl}/api/public/settings`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.contact.phone, "123");
      assert.equal(body.data.contact.hours, null);
    });
  },
);
