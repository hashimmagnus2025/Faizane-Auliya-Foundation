import { test, describe } from "node:test";
import assert from "node:assert/strict";

process.env.NODE_ENV = "test";
process.env.MONGODB_URI = "mongodb+srv://test:test@cluster.mongodb.net/test";
process.env.JWT_SECRET = "h".repeat(32);

const { Activity } = await import("../src/models/Activity.js");
const { TeamMember } = await import("../src/models/TeamMember.js");
const { Gallery } = await import("../src/models/Gallery.js");
const { Page } = await import("../src/models/Page.js");
const { Setting } = await import("../src/models/Setting.js");

describe("Activity model", () => {
  test("accepts a valid document with defaults", () => {
    const a = new Activity({ slug: "education", title: "Education", description: "x", icon: "GraduationCap" });
    assert.equal(a.validateSync(), undefined);
    assert.equal(a.order, 0);
    assert.equal(a.published, true);
    assert.equal(a.image, null);
  });

  test("rejects a missing slug/title/description/icon", () => {
    const err = new Activity({}).validateSync();
    assert.ok(err.errors.slug);
    assert.ok(err.errors.title);
    assert.ok(err.errors.description);
    assert.ok(err.errors.icon);
  });

  test("lowercases the slug", () => {
    const a = new Activity({ slug: "Education", title: "t", description: "d", icon: "i" });
    assert.equal(a.slug, "education");
  });

  test("has a (published, order) index", () => {
    const indexes = Activity.schema.indexes();
    const hasIndex = indexes.some(([spec]) => spec.published === 1 && spec.order === 1);
    assert.equal(hasIndex, true);
  });
});

describe("TeamMember model", () => {
  test("accepts a valid document with defaults", () => {
    const m = new TeamMember({ name: "Jane", role: "Member" });
    assert.equal(m.validateSync(), undefined);
    assert.equal(m.isPresident, false);
    assert.equal(m.bio, null);
  });

  test("rejects a missing name/role", () => {
    const err = new TeamMember({}).validateSync();
    assert.ok(err.errors.name);
    assert.ok(err.errors.role);
  });
});

describe("Gallery model", () => {
  test("requires an image with url/filename/alt", () => {
    const err = new Gallery({}).validateSync();
    assert.ok(err.errors["image"] || err.errors["image.url"] || err.errors["image.alt"]);
  });

  test("accepts a valid document and defaults tone to ivory", () => {
    const g = new Gallery({ image: { url: "/uploads/gallery/x.jpg", filename: "x.jpg", alt: "photo" } });
    assert.equal(g.validateSync(), undefined);
    assert.equal(g.tone, "ivory");
  });

  test("rejects an invalid tone value", () => {
    const g = new Gallery({
      image: { url: "/uploads/gallery/x.jpg", filename: "x.jpg", alt: "photo" },
      tone: "purple",
    });
    const err = g.validateSync();
    assert.ok(err.errors.tone);
  });
});

describe("Page model", () => {
  test("accepts a known slug", () => {
    const p = new Page({ slug: "home" });
    assert.equal(p.validateSync(), undefined);
  });

  test("rejects an unknown slug", () => {
    const p = new Page({ slug: "not-a-real-page" });
    const err = p.validateSync();
    assert.ok(err.errors.slug);
  });

  test("sections defaults to an empty object, seo defaults sensibly", () => {
    const p = new Page({ slug: "home" });
    assert.deepEqual(p.sections, {});
    assert.equal(p.seo.title, null);
  });
});

describe("Setting model", () => {
  test("defaults key to 'global'", () => {
    const s = new Setting({});
    assert.equal(s.key, "global");
  });

  test("contact.hours defaults to null (never fabricated)", () => {
    const s = new Setting({});
    assert.equal(s.contact.hours, null);
  });
});
