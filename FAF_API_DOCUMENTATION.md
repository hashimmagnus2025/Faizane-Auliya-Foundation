# FAF REST API Documentation (Proposal)

Status: proposal only, no routes built yet. Base URL (backend): `{BACKEND_URL}/api`. All responses use a consistent envelope:

```json
// success
{ "success": true, "data": { ... }, "meta": { ... } }
// error
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "fields": { "email": "Required" } } }
```

Standard HTTP status codes: `200/201` success, `400` validation, `401` unauthenticated, `403` unauthorized (wrong role), `404` not found, `409` conflict (e.g. duplicate webhook), `429` rate limited, `500` server error.

---

## 1. Authentication

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/login` | public, rate-limited | `{ email, password }` → verifies bcrypt hash, issues JWT (httpOnly cookie) |
| POST | `/auth/logout` | admin | Clears session cookie |
| GET | `/auth/me` | admin | Returns current admin profile (no password hash) |
| POST | `/auth/change-password` | admin | `{ currentPassword, newPassword }` |

- Rate limit on `/auth/login`: e.g. 10 attempts / 15 min / IP (via `express-rate-limit`), to satisfy the brief's "login rate limiting" requirement.
- No public registration endpoint exists. See the implementation plan's bootstrap script for how the first admin account is created.

### 1.1 Cross-origin correction — cookie attributes depend on the chosen topology

The original `sameSite=strict` claim was wrong for a Vercel-frontend + Render/Railway-backend split (different registrable domains = fully cross-site; `Strict`, and even `Lax`, would silently drop the cookie on the relevant cross-site requests). The actual attributes depend on which option from `FAF_FULLSTACK_ARCHITECTURE.md` §4.6 is chosen — **this is an open decision, not yet made**:

- **If Option A (custom subdomains, `api.fafnashik.com` + `www.fafnashik.com`)**: `Set-Cookie: faf_session=<jwt>; Domain=.fafnashik.com; Path=/; HttpOnly; Secure; SameSite=Lax`. Both apps share a registrable domain, so `Lax` is sufficient and safer than `None`.
- **If Option B (Next.js BFF proxy, default/recommended until DNS is confirmed)**: the cookie is set by the **Next.js** response (not Express directly) — `Set-Cookie: faf_session=<jwt>; Path=/; HttpOnly; Secure; SameSite=Lax`, domain omitted (defaults to the frontend's own host). The browser never sends this cookie to Express at all; Express instead receives the JWT forwarded in an internal server-to-server call, over a private `BACKEND_INTERNAL_URL` that is not reachable from the browser.
- **Never** use `SameSite=None` as the default design — it is only acceptable as a last resort if neither option is feasible, and would require a separate CSRF mitigation layer (double-submit token or strict `Origin` header validation on every state-changing route) that neither option needs.
- Express's CORS config also depends on the choice: Option A needs `origin: "https://www.fafnashik.com", credentials: true`; Option B can set `origin` to just the Next.js server's outbound address (or omit browser CORS for admin routes entirely, since the browser never calls Express directly for those).

## 2. Pages (Page Management)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/pages/:slug` | public | Returns one page's `sections`+`seo` (home, about, mission-vision, contact-info, footer) |
| GET | `/admin/pages/:slug` | admin | Same, for editing |
| PUT | `/admin/pages/:slug` | admin | Replace `sections`/`seo` for that slug |

- `:slug` validated against the fixed enum in the `Page` model — unknown slugs return `404`, not a dynamically-created document, to prevent accidental page sprawl.
- Per-slug body validation is explicit (e.g. a Joi/Zod schema per slug) rather than accepting arbitrary JSON, so a typo'd field name fails loudly instead of silently not rendering.

## 3. Activities

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/activities` | public | Published activities, sorted by `order` |
| GET | `/admin/activities` | admin | All activities incl. unpublished |
| POST | `/admin/activities` | admin | Create |
| PUT | `/admin/activities/:id` | admin | Update |
| DELETE | `/admin/activities/:id` | admin | Delete |
| PATCH | `/admin/activities/reorder` | admin | `{ order: [{ id, order }] }` bulk reorder |

Validation: `slug` unique + lowercase-kebab, `icon` against the lucide allow-list (§4 of schema doc), `title`/`description` required non-empty.

## 4. Team

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/team` | public | Published members, sorted by `order`, president first |
| GET | `/admin/team` | admin | All, incl. unpublished |
| POST | `/admin/team` | admin | Create |
| PUT | `/admin/team/:id` | admin | Update |
| DELETE | `/admin/team/:id` | admin | Delete |
| PATCH | `/admin/team/reorder` | admin | Bulk reorder |

Setting `isPresident: true` on one member unsets it on any other in the same transaction (controller-level, see schema doc §4).

## 5. Gallery

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/gallery` | public | Published images, sorted by `order`; supports `?category=` filter |
| GET | `/admin/gallery` | admin | All, incl. unpublished |
| POST | `/admin/gallery` | admin | Create one (after image upload, see §9) |
| POST | `/admin/gallery/bulk` | admin | Create many at once (multi-upload UX) |
| PUT | `/admin/gallery/:id` | admin | Update caption/category/order/published |
| DELETE | `/admin/gallery/:id` | admin | Delete (also deletes the Cloudinary asset) |

## 5a. Impact Statistics (correction — was missing from the first pass)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/impact-stats` | public | Published stats, sorted by `order` |
| GET | `/admin/impact-stats` | admin | All |
| POST | `/admin/impact-stats` | admin | Create |
| PUT | `/admin/impact-stats/:id` | admin | Update |
| DELETE | `/admin/impact-stats/:id` | admin | Delete |
| PATCH | `/admin/impact-stats/reorder` | admin | Bulk reorder |

## 5b. Government Schemes (correction — was missing from the first pass)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/schemes` | public | Published schemes, sorted by `order` |
| GET | `/admin/schemes` | admin | All |
| POST | `/admin/schemes` | admin | Create |
| PUT | `/admin/schemes/:id` | admin | Update |
| DELETE | `/admin/schemes/:id` | admin | Delete |
| PATCH | `/admin/schemes/reorder` | admin | Bulk reorder |

## 6. Testimonials

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/testimonials` | public | **Only `status:"approved"`**, sorted by `order` |
| POST | `/public/testimonials/submit` | public, rate-limited | Visitor self-submission → always created as `status:"pending"` |
| GET | `/admin/testimonials` | admin | All statuses |
| POST | `/admin/testimonials` | admin | Create (admin-authored, default `status:"approved"` or `"pending"` — admin choice) |
| PUT | `/admin/testimonials/:id` | admin | Edit content |
| PATCH | `/admin/testimonials/:id/status` | admin | `{ status: "approved" \| "rejected" }` |
| DELETE | `/admin/testimonials/:id` | admin | Delete |

This is the API-level enforcement of the policy already visible in `app/testimonials/page.tsx`: the public route can never return an unapproved or fabricated quote.

## 7. Donations

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/donations/initiate` | public, rate-limited | Body: `{ donorName, email, phone, amount, message?, consentGiven }`. Creates `Donation{status:"created"}`, calls Razorpay Orders API, returns `{ orderId, amountInPaise, keyId }` |
| POST | `/donations/verify` | public | Body: `{ razorpayOrderId, razorpayPaymentId, razorpaySignature }`. Client-side confirmation check only — see §7.1 |
| POST | `/webhooks/razorpay` | Razorpay only (signature-verified, no cookie auth) | Authoritative status writer — see §7.2 |
| GET | `/admin/donations` | admin | List, filter by `status`/date range, paginated. PII fields (`donorName`,`email`,`phone`,`message`) included — admin-only, never on a public route |
| GET | `/admin/donations/:id` | admin | Full transaction detail incl. Razorpay IDs and `statusHistory` timeline |
| PUT | `/admin/donations/:id` | admin | **Deliberately narrow**: accepts only an internal `note` field. The request body is passed through an allow-list that strips `status`, `razorpayOrderId`, `razorpayPaymentId`, `razorpayRefundId` even if present — there is no code path, anywhere, for an admin to write a financial field |
| GET | `/admin/donations/export.csv` | admin | CSV export of filtered results |
| GET | `/admin/donations/summary` | admin | Totals: `{ totalPaid, totalPending, countPaid, countPending, recentN }` — powers the dashboard |

Server-side validation on `/donations/initiate`: `amount` must be a positive integer rupee value within a sane bound (e.g. ₹10 – ₹10,00,000, configurable), `email` RFC-pattern, `phone` digits-only pattern, `consentGiven` must be `true` — mirrors the brief's required donor fields exactly.

### 7.1 `/donations/verify` — exact role (correction: clarified, not a source of truth)

This endpoint exists purely to let the browser show an immediate "thank you" screen without waiting for Razorpay's webhook (which can lag by seconds). Its logic:
1. Recompute `HMAC-SHA256(razorpayOrderId + "|" + razorpayPaymentId, RAZORPAY_KEY_SECRET)` and compare to the submitted `razorpaySignature` (Razorpay's documented checkout-callback verification method).
2. On match: set `razorpaySignatureVerified: true` and return a success response to the browser **for display purposes only**.
3. **It never sets `status: "paid"` itself.** That write happens exclusively in the webhook handler (§7.2). If the webhook hasn't arrived yet when `/verify` runs, the browser shows "payment received, confirming..." rather than a final "paid" state, and the admin dashboard will show `created`/`pending` until the webhook lands (typically within a few seconds).
4. On signature mismatch: respond with an error and do **not** touch the Donation document — a forged/tampered callback must never be able to influence stored state at all, not even to flip a cosmetic flag.

### 7.2 `/webhooks/razorpay` — the one place `status` is actually written

1. **Raw body required**: this route needs the unparsed request body for signature verification, so Express must mount `express.raw({ type: "application/json" })` scoped to this one path, registered *before* the global `express.json()` middleware applies to other routes.
2. Verify `X-Razorpay-Signature` header against `HMAC-SHA256(rawBody, RAZORPAY_WEBHOOK_SECRET)`. Mismatch → `400`, no state change, logged as a potential spoofing attempt.
3. Parse the event `type`:
   - `payment.captured` → find `Donation` by `razorpayOrderId`, set `status: "paid"`, `razorpayPaymentId`, append to `statusHistory`.
   - `payment.failed` → set `status: "failed"`, `failureReason` from `error_description`, append to `statusHistory`.
   - `refund.processed` (or `payment.refunded`) → set `status: "refunded"`, `razorpayRefundId`, append to `statusHistory`. Refunds are **always** foundation-initiated from the Razorpay dashboard directly (there is no "refund" button in the FAF admin panel for MVP) — this webhook only ever *reflects* a refund that already happened, it never *triggers* one.
4. **Duplicate-delivery guard**: before applying any state change, check whether the event's unique id is already in `Donation.webhookEventIds`. If present, respond `200` immediately and do nothing further — Razorpay's own retry behavior (it retries on anything but a `2xx`) means this check must run first, every time, not just as a best-effort optimization.
5. Always respond `200` once the event is durably processed (or recognized as a duplicate) — a non-2xx response makes Razorpay retry, which is correct behavior for genuine transient failures but must not be confused with "reject this payment."
6. This handler runs with **no cookie/session auth** (Razorpay can't present one) — its only trust boundary is the signature check in step 2. It must never be reachable with a weaker check (e.g. "trust if `Content-Type` looks right") under any circumstance.

## 8. Contact

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/contact` | public, rate-limited | `{ name, email, phone?, subject, message }` → validates, stores `ContactMessage{status:"unread"}`. Returns success only after MongoDB confirms the write. |
| GET | `/admin/messages` | admin | List, filter by `status`, paginated |
| GET | `/admin/messages/:id` | admin | Detail |
| PATCH | `/admin/messages/:id/status` | admin | `{ status: "read" \| "unread" }` |
| DELETE | `/admin/messages/:id` | admin | Delete |

Validation rules reuse exactly what `ContactForm.tsx` already enforces client-side (required name/email/subject/message, email format, optional phone pattern, message min-length) — server-side re-validation, never trusting the client alone.

## 9. Media Upload

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/admin/media/upload` | admin | `multipart/form-data`, single or multiple files → uploads to Cloudinary → returns `[{ url, publicId, width, height }]` |
| DELETE | `/admin/media/:publicId` | admin | Deletes a Cloudinary asset (called when a CMS record referencing it is deleted/replaced) |

- File type allow-list (`image/jpeg, image/png, image/webp`), size limit (e.g. 8MB/file) enforced via `multer` before the Cloudinary call.
- Upload is a separate step from record create/update so the admin UI can preview before saving (standard pattern); orphaned uploads (uploaded but never attached) are acceptable and can be swept later — not a blocker for MVP.

## 10. Settings

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/settings` | public | Non-sensitive subset: name, contact, socials, logo, donation info |
| GET | `/admin/settings` | admin | Full document |
| PUT | `/admin/settings` | superadmin only | Update (upsert the single `key:"global"` row) |

## 11. Dashboard

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/admin/dashboard` | admin | Aggregate: donation totals (from §7 summary), recent 5 donations, recent 5 unread messages, content counts (activities/team/gallery/testimonials with published vs. total) |

## 12. Cross-cutting Middleware

- **`auth.js`**: verifies JWT cookie, attaches `req.admin`; a second `requireRole("superadmin")` variant for Settings/Admin-management routes.
- **`rateLimit.js`**: applied to `/auth/login`, `/donations/initiate`, `/contact`, `/public/testimonials/submit`.
- **`validate.js`**: wraps Joi/Zod schemas per route, returns `400` with field-level messages on failure.
- **`errorHandler.js`**: single final error middleware, never leaks stack traces in production responses, logs server-side.
- **CORS**: `origin: process.env.CORS_ORIGIN` (the deployed frontend URL only), `credentials: true` (required for the httpOnly auth cookie to be sent cross-origin).
- **Security headers**: `helmet()` on the Express app.
- **Input sanitization**: `express-mongo-sanitize` (or equivalent) to strip Mongo operator injection (`$gt`, etc.) from any user-controlled input before it reaches Mongoose queries.
