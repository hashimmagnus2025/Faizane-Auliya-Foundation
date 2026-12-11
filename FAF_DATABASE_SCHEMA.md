# FAF Database Schema (MongoDB + Mongoose)

Status: Phases 3–5 CMS, donation, contact-submission and admin models are implemented. The donation schema below reflects the current code. Field choices map to existing verified content and must not introduce unverified foundation claims.

General conventions for every schema below:
- `timestamps: true` on every model (`createdAt`, `updatedAt`).
- `order: Number` (default `0`) on every content collection that renders as an ordered list, so admin drag-reorder maps to a simple sort.
- `published: Boolean` (default per-model, noted below) so draft content never leaks to public APIs.
- Image fields store `{ url, filename, width, height }` — never raw binary. The current development implementation stores sanitized uploads locally; production requires persistent storage.

---

## 1. Admin

```js
{
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["superadmin", "editor"], default: "editor" },
  lastLoginAt: Date,
  isActive: { type: Boolean, default: true },
}
```
- Password is never stored plaintext; `passwordHash` via bcrypt, `select: false` so it's excluded from default queries.
- `superadmin` can manage other Admin accounts and Settings; `editor` cannot (role-gate in middleware, see API doc).
- Index: unique on `email`.

## 2. Page

One document per route. Modeled as a flexible key-value document per page slug rather than one rigid schema per page, since each page's editable fields differ, and the admin UI renders a form driven by this shape.

**Correction — the slug enum was too narrow in the first pass.** Every route has its own hardcoded `pageMetadata({...})` call today (`lib/seo.ts` consumers in each `app/**/page.tsx`), not just the 5 originally listed — so every route needs at least an `seo` sub-document, even where it has no free-form `sections` body (because that page's content comes entirely from a dedicated collection like `Activity`/`Gallery`/`Testimonial`).

```js
{
  slug: { type: String, required: true, unique: true, enum: [
    "home", "about", "mission-vision", "contact-info", "footer",
    "activities", "team", "gallery", "testimonials", "donate", "contact",
  ] },
  title: String,
  sections: { type: mongoose.Schema.Types.Mixed, default: {} },
  // Only "home", "about", "mission-vision", "contact-info", "footer" have a
  // meaningful `sections` body. The rest (activities/team/gallery/
  // testimonials/donate/contact) keep `sections: {}` — their body content is
  // driven entirely by Activity/TeamMember/Gallery/Testimonial/Setting, this
  // doc only carries their `seo` override.
  seo: {
    title: String,
    description: String,
    ogImage: { url: String, publicId: String },
  },
}
```

### `sections` shape for `slug: "home"` (fully enumerated — was previously hand-waved)

```js
sections: {
  heroOverline: String,            // e.g. "Nashik, Maharashtra · Est. 2019"
  heroHeadingLine1: String,
  heroHeadingPrefix: String,
  heroHeadingHighlight: String,    // retains the existing gold-highlight treatment
  heroHeadingLine3: String,
  heroDescription: String,
  heroImage: { url: String, filename: String, width: Number, height: Number },
  heroStats: [{ value: String, label: String }],   // "300+ students supported", "₹25 Lakh+ disbursed", "Serving since 2020"
  introHeading: String,
  introBody: String,
  trustPillars: [{ icon: String, title: String, body: String }],  // WhySupport.tsx's 4 cards; icon validated against the same lucide allow-list as Activity.icon
  donateCtaHeading: String,
  donateCtaBody: String,
  donateCtaExamples: [{ amount: String, note: String }],
}
```

- `Mixed` is deliberate: each page's field set is defined and validated at the **controller/Joi-schema level per slug** (see API doc §2), not at the Mongoose level, so adding a new editable field to one page never requires a migration.
- Index: unique on `slug`.
- About sections also include editable hero copy, story paragraphs, focus areas, and values. Mission/Vision sections contain only the foundation-approved mission and vision statements. All page writes use strict per-slug Zod validation.

## 3. Activity

Maps 1:1 to existing `content/activities.ts`.

```js
{
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  icon: { type: String, required: true }, // lucide-react icon name, validated against an allow-list
  image: { url: String, publicId: String, alt: String },
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}
```
- Index: unique on `slug`; index on `(published, order)` for the public list query.
- `icon` validated server-side against a fixed allow-list of lucide icon names actually imported in `Activities.tsx`/`app/activities/page.tsx` (`GraduationCap, HandHeart, Users, Stethoscope, BookOpen, Heart`, extensible) — prevents an admin typo from rendering a blank icon.

## 4. TeamMember

Maps 1:1 to existing `content/team.ts`.

```js
{
  name: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  bio: { type: String, default: null },
  photo: { url: String, publicId: String, alt: String },
  isPresident: { type: Boolean, default: false }, // drives the "featured" card on homepage/team page
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}
```
- Only one document should have `isPresident: true` at a time; enforced in the controller (unset the previous one on set), not as a unique index, since it can legitimately be `false` for everyone transiently.
- Index on `(published, order)`.

## 5. Gallery

Maps 1:1 to existing `content/gallery.ts`.

```js
{
  image: { url: { type: String, required: true }, publicId: String, alt: { type: String, required: true } },
  caption: { type: String, default: null },
  category: { type: String, default: null }, // e.g. "Education", "Charity" — optional per brief
  tone: { type: String, enum: ["green", "ivory", "gold"], default: "ivory" }, // existing visual variant
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}
```
- Index on `(published, order)`; optional index on `category` once categories are in use.

## 5a. ImpactStat (correction — was missing from the first pass)

Maps 1:1 to `content/impact.ts`'s `impactStats`, currently consumed by both `ImpactStory.tsx` (homepage) and `app/testimonials/page.tsx`.

```js
{
  value: { type: String, required: true },   // display-ready text, e.g. "300+" or "₹25 Lakh+"
  label: { type: String, required: true },
  source: { type: String, default: null },   // attribution when verified source is supplied
  icon: { type: String, default: null },
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}
```
- Index on `(published, order)`.

## 5b. Scheme (correction — was missing from the first pass)

Maps 1:1 to `content/impact.ts`'s `schemes`, currently consumed by both `WhySupport.tsx` (homepage) and `app/activities/page.tsx`.

```js
{
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, default: null },
  image: { url: String, filename: String, width: Number, height: Number },
  benefits: [String],
  reach: { type: String, default: null },   // verified reach text when supplied
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}
```
- Index on `(published, order)`.
- The existing caveat in `content/activities.ts` ("Disaster Relief appears on the live homepage without a full description; intentionally omitted until verified copy is supplied") carries forward as policy, not as a field: no placeholder/fabricated `Scheme` document should ever be seeded for it.

## 6. Testimonial

```js
{
  name: { type: String, required: true, trim: true },
  role: { type: String, default: null }, // e.g. "Parent of a student", self-described
  quote: { type: String, required: true },
  photo: { url: String, publicId: String, alt: String },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  source: { type: String, enum: ["admin", "public-submission"], default: "admin" },
  order: { type: Number, default: 0 },
}
```
- Public API returns only `status: "approved"` documents — this directly continues the existing `testimonials/page.tsx` policy of **never showing unapproved/fabricated quotes**; the current empty state is reused when zero are approved.
- A `public-submission` flow (if the foundation wants visitors to submit their own story) always lands in `status: "pending"`; it can never auto-publish.

## 7. Donation (implemented)

```js
{
  donorName: { type: String, required: true, trim: true },
  donorEmail: { type: String, required: true, lowercase: true, trim: true },
  donorPhone: { type: String, required: true, trim: true },
  panNumber: { type: String, uppercase: true, trim: true, select: false }, // optional; explicitly returned only to Super Admin on detail
  isAnonymous: { type: Boolean, default: false },
  amount: { type: Number, required: true, min: 1 }, // whole INR rupees
  currency: { type: String, default: "INR" },
  category: { type: String, default: null, trim: true }, // category-name snapshot; nullable for historical records
  purpose: { type: String, default: null },
  status: {
    type: String,
    enum: ["created", "pending", "paid", "failed", "partially_refunded", "refunded"],
    default: "created",
  },
  razorpayOrderId: { type: String, required: true, unique: true },
  razorpayPaymentId: { type: String }, // unique + sparse
  receiptNumber: { type: String }, // unique + sparse
  razorpaySignatureVerified: { type: Boolean, default: false },
  statusHistory: [{
    status: { type: String, enum: ["created", "pending", "paid", "failed", "partially_refunded", "refunded"] },
    source: { type: String, enum: ["system", "checkout-verify", "razorpay-webhook"] },
    eventId: String,
    paymentId: String,
    note: String,
    occurredAt: { type: Date, default: Date.now },
  }],
  refundHistory: [{
    refundId: { type: String, required: true },
    amountInPaise: { type: Number, required: true },
    eventId: String,
    occurredAt: { type: Date, default: Date.now },
  }],
  refundedAmountInPaise: { type: Number, default: 0 },
  failureReason: { type: String, default: null },
  adminNote: { type: String, default: null },
  paidAt: { type: Date, default: null },
  publicStatusTokenHash: { type: String, select: false }, // unique + sparse; raw token is returned once at order creation
}
```

- Money is stored as whole INR rupees; Razorpay order amounts are calculated in paise by multiplying the validated integer amount by 100. Refund amounts are stored in paise.
- Checkout signature verification can transition `created` to `pending`, but only a verified webhook can transition to `paid`. Captured amount and currency must match the donation. Invalid browser signatures leave the record unchanged.
- Refund IDs are unique. Partial amounts accumulate idempotently; status is `partially_refunded` until accumulated refunds equal the original amount, then `refunded`.
- `WebhookEvent` is a separate idempotency ledger keyed by provider and event ID (provider header when available, otherwise SHA-256 of raw body), with `processing`/`processed` state and retry lease handling.
- `statusHistory` records each financial transition. Admin APIs can only update `adminNote`, never payment fields/status.
- Public status/receipt lookup uses a high-entropy token whose hash is stored; public responses do not include donor email or phone.
- New orders require an existing `DonationCategory` and save its name as a snapshot. Renaming/deleting a category does not rewrite historical donation records. Optional PAN is validated at order creation and excluded from normal queries and all non-Super-Admin response paths.
- Indexes: unique `razorpayOrderId`, unique sparse `razorpayPaymentId`, `receiptNumber`, public token hash and refund IDs; additional `(status, createdAt)` and donor email indexes support admin queries.

## 8. ContactSubmission

```js
{
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, default: null, trim: true },
  subject: { type: String, default: null, trim: true },
  message: { type: String, required: true },
  status: { type: String, enum: ["new", "read", "archived"], default: "new" },
}
```
- Public submissions are private after creation and readable only through admin APIs.
- Index on `(status, createdAt)` for the admin inbox.

## 9. DonationTier

```js
{
  amount: { type: Number, required: true, min: 50, max: 500000 }, // whole INR rupees
  label: { type: String, default: null },
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}
```

Only published tiers are returned by the public donation API. Suggested tiers are bounded by the same amount limits as custom donations.

## 10. DonationCategory

```js
{
  name: { type: String, required: true, trim: true, maxlength: 100 },
  normalizedName: { type: String, required: true, select: false }, // lowercase uniqueness key
}
```

The normalized name has a unique index to reject case-insensitive duplicates. Categories are editable by admins and deletable only by Super Admin; donations retain the selected category name as a snapshot, so category removal does not alter historical donations.

## 11. WebhookEvent

```js
{
  provider: { type: String, required: true },
  eventId: { type: String, required: true },
  eventType: { type: String, default: null },
  status: { type: String, enum: ["processing", "processed"], default: "processing" },
  processedAt: { type: Date, default: null },
}
```

Unique compound index on `(provider, eventId)` provides delivery idempotency; timestamps provide a stale-processing lease for safe retry.

## 12. Setting

Single-document collection (one row) for foundation-wide values currently in `content/site.ts`.

```js
{
  key: { type: String, required: true, unique: true, default: "global" },
  contact: {
    phone: String,
    phoneHref: String,
    email: String,
    address: String,
    hours: { type: String, default: null }, // VERIFY: not on live site; stays null until supplied
  },
  socials: [{ label: String, href: String, icon: String }], // HTTPS only
}
```
- Contact and HTTPS-only social links are editable. Single document enforced by the unique `key: "global"` and controller upsert.
- Suggested donation tiers are stored separately in `DonationTier`; donation-specific banking and payment details remain unconfigured until verified.

---

## 13. Relationships

This domain has almost no cross-collection relationships — it's a content-management system, not a transactional app with foreign keys. The two real relationships:

- `TeamMember.isPresident` is a soft, application-enforced singleton flag rather than a reference — avoids a fragile `Setting.presidentId` pointer that could dangle if a member is deleted.
- `Donation` and `ContactSubmission` have no relation to `Admin` (donations/submissions come from the public, not from admins) — `Admin` only appears via `req.admin` for authorization.

No model needs `ref`/`populate` for the MVP scope described in the brief.

## 14. Seed Data Plan

A one-time `backend/src/scripts/seed.js` (run manually, never automatically on deploy) will:
1. Read `content/activities.ts`, `content/team.ts`, `content/gallery.ts`, `content/impact.ts` (→ now split across `ImpactStat` and `Scheme`), `content/site.ts` values (copied as plain JS objects, not imported cross-project, since backend and frontend are separate npm packages). Also captures the currently-hardcoded `Hero.tsx`/`WhySupport.tsx`/`DonateCta.tsx` copy into `Page("home").sections` and the duplicated donation tiers into `Setting.donation.suggestedTiers`, so the very first admin login already reflects 100% of today's visible copy — nothing left silently hardcoded.
2. Upload each referenced image in `public/images/**` and `public/media/**` to Cloudinary once, capturing the returned `secure_url` + `public_id`.
3. Insert documents into the collections above with those Cloudinary URLs.
4. Leave every `VERIFY:`-flagged field (UPI, bank details, office hours) as `null`, exactly as today.
5. Leave `Testimonial` collection **empty** — matching the current honest empty state; no Lorem-ipsum seed data, ever.

This guarantees the first admin login already sees the real, live content instead of a blank system — with zero fabricated values introduced in the process.
