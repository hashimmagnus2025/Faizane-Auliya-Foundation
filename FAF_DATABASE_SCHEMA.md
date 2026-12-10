# FAF Database Schema Proposal (MongoDB + Mongoose)

Status: proposal only, no models created yet. Field choices map directly to what the existing `content/*.ts` files already contain, so migration is a straight copy, not a redesign.

General conventions for every schema below:
- `timestamps: true` on every model (`createdAt`, `updatedAt`).
- `order: Number` (default `0`) on every content collection that renders as an ordered list, so admin drag-reorder maps to a simple sort.
- `published: Boolean` (default per-model, noted below) so draft content never leaks to public APIs.
- Image fields store `{ url, publicId, alt }` — never raw binary — where `publicId` is the Cloudinary asset id (needed to delete/replace the asset later).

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
  heroHeadingLines: [String],      // the 3 staggered <span> lines in Hero.tsx
  heroDescription: String,
  heroImage: { url: String, publicId: String, alt: String },
  heroStats: [{ value: String, label: String }],   // "300+ students supported", "₹25 Lakh+ disbursed", "Serving since 2020"
  introHeading: String,
  introBody: String,
  trustPillars: [{ icon: String, title: String, body: String }],  // WhySupport.tsx's 4 cards; icon validated against the same lucide allow-list as Activity.icon
  donateCtaHeading: String,
  donateCtaBody: String,
}
```

- `Mixed` is deliberate: each page's field set is defined and validated at the **controller/Joi-schema level per slug** (see API doc §2), not at the Mongoose level, so adding a new editable field to one page never requires a migration.
- Index: unique on `slug`.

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
  value: { type: String, required: true },   // e.g. "300" — kept as string since CountUp parses it, and some values could gain non-numeric prefixes later
  suffix: { type: String, default: "" },     // e.g. "+", " Lakh+", "%"
  label: { type: String, required: true },
  source: { type: String, required: true },  // the verbatim attribution, e.g. "Education Support — Monetary Support"
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}
```
- Index on `(published, order)`.

## 5b. Scheme (correction — was missing from the first pass)

Maps 1:1 to `content/impact.ts`'s `schemes`, currently consumed by both `WhySupport.tsx` (homepage) and `app/activities/page.tsx`.

```js
{
  name: { type: String, required: true },
  detail: { type: String, required: true },
  reach: { type: String, required: true },   // e.g. "60+ individuals" — free text, not a number, matches today's data exactly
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

## 7. Donation

```js
{
  donorName: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 1 }, // in INR rupees; stored as integer paise internally is safer — see note
  amountInPaise: { type: Number, required: true }, // source of truth sent to Razorpay
  message: { type: String, default: null },
  consentGiven: { type: Boolean, required: true },
  status: {
    type: String,
    enum: ["created", "pending", "paid", "failed", "refunded"],
    default: "created",
  },
  razorpayOrderId: { type: String, index: true },
  razorpayPaymentId: { type: String, default: null, index: true },
  razorpayRefundId: { type: String, default: null },        // set only on a refund webhook
  razorpaySignatureVerified: { type: Boolean, default: false },
  webhookEventIds: { type: [String], default: [] },         // dedup guard, see below
  statusHistory: {                                           // correction — explicit audit trail
    type: [{
      status: String,
      source: { type: String, enum: ["client-verify", "webhook"] },
      eventId: String,       // the Razorpay event id that caused this transition, if any
      at: { type: Date, default: Date.now },
    }],
    default: [],
  },
  failureReason: { type: String, default: null },
}
```
- **Dedup strategy**: Razorpay webhooks can be delivered more than once for the same event. Each incoming webhook's unique `event.id` is pushed into `webhookEventIds`; if it's already present, the handler returns `200` without reapplying the state change. This satisfies the brief's "prevent duplicate webhook processing" requirement directly in the schema rather than relying on an external idempotency store.
- **Status transition rules (correction — made explicit per the review)**:
  - `created` → set the moment `/donations/initiate` creates the Razorpay order; nothing paid yet.
  - `created` → `pending`: optional, only if Razorpay reports an intermediate state (e.g. UPI collect-request sent, awaiting the payer's app confirmation) — most card/UPI-instant flows skip this and go straight to `paid`/`failed`.
  - `created`/`pending` → `paid`: **only** ever set by the `payment.captured` webhook handler, after signature verification. The `/donations/verify` client-callback route is allowed to *read* and show a "payment successful" message to the browser based on its own signature check, but it is documented as **not the write-path of record** — it may optimistically flip the UI, but the authoritative `status` field write happens from the webhook handler. If the webhook arrives first (common), `/verify`'s check is redundant-but-harmless; if `/verify` arrives first, it may set a transient `pending`-like client-confirmed flag but the webhook's `paid` write is what actually unlocks admin-visible "paid" status — this ordering is called out explicitly in the API doc.
  - `created`/`pending` → `failed`: set by `payment.failed` webhook; `failureReason` populated from the event payload's `error_description`.
  - `paid` → `refunded`: set **only** by a `refund.processed` (or `payment.refunded`) webhook, never by an admin UI action. `razorpayRefundId` recorded.
  - **No code path exists, anywhere, for an admin to directly set `status` to `paid` or `refunded` via the admin API** — the `PUT /admin/donations/:id` endpoint (if one exists at all) is restricted to non-financial fields only (e.g. internal notes), enforced by excluding `status`/`razorpay*` fields from that route's accepted body, not just by UI omission. This directly satisfies "never allow an admin to manually mark an unverified donation as paid."
  - Every transition appends one entry to `statusHistory` — gives the admin Donation-detail view (admin spec §8) a literal timeline instead of just a final status, useful for support disputes ("the donor says they paid but it shows failed").
- Money is stored in **paise** (`amountInPaise`, integer) as the authoritative value passed to/from Razorpay (which is paise-denominated); `amount` (rupees, for display) is derived/stored alongside for admin-table readability — avoids floating-point rupee math anywhere in the payment path.
- Indexes: `razorpayOrderId` (lookup during verify step), `razorpayPaymentId`, `(status, createdAt)` for the admin dashboard/export queries.
- **Donor PII access control (correction — made explicit per the review)**: `donorName`, `email`, `phone`, `message` are only ever returned by `/admin/*` routes (both roles, `editor` and `superadmin` — donations visibility is not superadmin-gated, per the admin-spec permissions table). They are **never** included in any `/public/*` response, never logged in plaintext application logs (log the donation `_id` and status, not the PII fields), and the CSV export endpoint is itself an authenticated admin-only route, not a public link — so an exported CSV is only ever in the hands of someone who already has admin access.

## 8. ContactMessage

```js
{
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, default: null },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ["unread", "read"], default: "unread" },
}
```
- Mirrors the exact fields already validated client-side in `components/sections/ContactForm.tsx` (`name, email, phone, subject, message`) — the new backend validation in §9/Contact API reuses the same rules (required name/email/subject/message, optional phone, min-length message) so no UX regression.
- Index on `(status, createdAt)` for the admin inbox.

## 9. Setting

Single-document collection (one row) for foundation-wide values currently in `content/site.ts`.

```js
{
  key: { type: String, required: true, unique: true, default: "global" },
  foundationName: String,
  shortName: String,
  city: String,
  state: String,
  country: String,
  registrationNo: String,
  registeredYear: String,
  servicesSince: String,
  vision: String,
  mission: String,
  description: String,
  focusAreas: [String],
  contactPhone: String,
  contactPhoneHref: String,
  contactEmail: String,
  contactAddress: String,
  contactHours: { type: String, default: null }, // VERIFY: not on live site; stays null until supplied
  socials: [{ label: String, href: String, icon: String }],
  logo: { url: String, publicId: String },
  donation: {
    externalFormUrl: { type: String, default: null },
    upiId: { type: String, default: null },        // VERIFY: null until foundation confirms
    qrImage: { url: String, publicId: String, default: null },
    bankDetails: {
      accountName: String, accountNumber: String, ifsc: String, bank: String,
      default: null,
    },
    suggestedTiers: {                               // correction — was hardcoded & duplicated in two components
      type: [{ amount: String, note: String }],
      default: [],
    },
  },
}
```
- `donation.suggestedTiers` replaces the currently-duplicated `tiers` arrays hand-copied into both `components/sections/DonateCta.tsx` and `app/donate/page.tsx` — one admin-edited source feeding both.
- Single document enforced by the unique `key: "global"` + controller logic (upsert, never insert a second row).
- Every field the current audit marked `VERIFY:` (office hours, UPI ID, QR, bank details) is seeded as `null` — the admin UI's existing "pending verification" pattern (already built in `app/donate/page.tsx`) continues to render those sections as "pending" until an admin fills them in, so the honesty posture from the frontend phases is structurally guaranteed, not just a copywriting choice.

---

## 10. Relationships

This domain has almost no cross-collection relationships — it's a content-management system, not a transactional app with foreign keys. The two real relationships:

- `TeamMember.isPresident` is a soft, application-enforced singleton flag rather than a reference — avoids a fragile `Setting.presidentId` pointer that could dangle if a member is deleted.
- `Donation` and `ContactMessage` have no relation to `Admin` (donations/messages come from the public, not from admins) — `Admin` only appears via `req.admin` in audit logging (optional future field: `reviewedBy: ObjectId ref Admin` on Testimonial, if the foundation wants to track who approved what).

No model needs `ref`/`populate` for the MVP scope described in the brief.

## 11. Seed Data Plan

A one-time `backend/src/scripts/seed.js` (run manually, never automatically on deploy) will:
1. Read `content/activities.ts`, `content/team.ts`, `content/gallery.ts`, `content/impact.ts` (→ now split across `ImpactStat` and `Scheme`), `content/site.ts` values (copied as plain JS objects, not imported cross-project, since backend and frontend are separate npm packages). Also captures the currently-hardcoded `Hero.tsx`/`WhySupport.tsx`/`DonateCta.tsx` copy into `Page("home").sections` and the duplicated donation tiers into `Setting.donation.suggestedTiers`, so the very first admin login already reflects 100% of today's visible copy — nothing left silently hardcoded.
2. Upload each referenced image in `public/images/**` and `public/media/**` to Cloudinary once, capturing the returned `secure_url` + `public_id`.
3. Insert documents into the collections above with those Cloudinary URLs.
4. Leave every `VERIFY:`-flagged field (UPI, bank details, office hours) as `null`, exactly as today.
5. Leave `Testimonial` collection **empty** — matching the current honest empty state; no Lorem-ipsum seed data, ever.

This guarantees the first admin login already sees the real, live content instead of a blank system — with zero fabricated values introduced in the process.
