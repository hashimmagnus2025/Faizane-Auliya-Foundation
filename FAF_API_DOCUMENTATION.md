# FAF REST API Documentation

Status: Phases 3–5 are implemented. Donation processing is implemented for Razorpay TEST MODE, but real gateway verification is blocked until test credentials and a webhook secret are configured. Base URL (backend): `{BACKEND_URL}/api`. Admin browser requests use the same-origin Next.js BFF, which forwards the httpOnly session token server-to-server. Mutating BFF requests must include the exact same-site `Origin`. All responses use a consistent envelope:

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
| GET | `/public/pages/:slug` | public | Returns one page's `sections`+`seo` for the fixed page slug enum |
| GET | `/admin/pages/:slug` | admin | Same, for editing |
| PUT | `/admin/pages/:slug` | admin | Update allow-listed `sections` and/or `seo` for that slug |

- `:slug` validated against the fixed enum in the `Page` model — unknown slugs return `404`, not a dynamically-created document, to prevent accidental page sprawl.
- Per-slug Zod body validation rejects unknown section fields. Editable section sets are Home, About, and Mission/Vision; other route documents carry SEO overrides.
- Public content fetches use resource cache tags (`activities`, `team`, `gallery`, `settings`, `impact-stats`, `schemes`, `donation-tiers`, `donation-categories`, and `page-<slug>`); successful BFF mutations invalidate the matching tag.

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

`ImpactStat` records include the display `value`, `label`, optional icon, and optional foundation-verified `source`.

## 5b. Government Schemes (correction — was missing from the first pass)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/schemes` | public | Published schemes, sorted by `order` |
| GET | `/admin/schemes` | admin | All |
| POST | `/admin/schemes` | admin | Create |
| PUT | `/admin/schemes/:id` | admin | Update |
| DELETE | `/admin/schemes/:id` | admin | Delete |
| PATCH | `/admin/schemes/reorder` | admin | Bulk reorder |

`Scheme` records include a stable slug, title, description, optional image/icon, benefits, and optional verified reach text.

## 6. Testimonials

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/testimonials` | public | **Only `status:"approved"`**, sorted by `order` |
| GET | `/admin/testimonials` | admin | All statuses |
| POST | `/admin/testimonials` | admin | Create (admin-authored, default `status:"approved"` or `"pending"` — admin choice) |
| PUT | `/admin/testimonials/:id` | admin | Edit content |
| PATCH | `/admin/testimonials/:id/status` | admin | `{ status: "approved" \| "rejected" }` |
| DELETE | `/admin/testimonials/:id` | admin | Delete |

The public route returns only approved records. Testimonial content is administered through the authenticated CMS; no public testimonial-submission endpoint is currently enabled.

## 7. Donations

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/public/donations/order` | public, rate-limited | `{ donorName, donorEmail, donorPhone, amount, categoryId, panNumber?, purpose?, isAnonymous? }`; category must exist; PAN is optional and validated as `ABCDE1234F`; ₹50–₹500,000, whole rupees. Creates the order server-side and returns order details, TEST MODE key ID and opaque status token. |
| POST | `/public/donations/verify` | public, rate-limited | Verifies Checkout HMAC-SHA256. Invalid signatures do not change the donation; valid callbacks set pending/signature-verified only, never paid. |
| POST | `/public/donations/status` | public, rate-limited | `{ statusToken }`; reads only status/receipt fields; donor email and phone are never returned. |
| GET | `/public/donations/tiers` | public | Published suggested donation tiers. |
| GET | `/public/donations/categories` | public | Donation categories available to the donation form. |
| GET | `/admin/donation-categories` | admin | List category records. |
| POST | `/admin/donation-categories` | admin | Create a category; duplicate names are rejected case-insensitively. |
| PUT | `/admin/donation-categories/:id` | admin | Rename a category. Existing donations retain the category-name snapshot. |
| DELETE | `/admin/donation-categories/:id` | superadmin | Remove a category from future donation forms; historical donation snapshots are unchanged. |
| POST | `/webhooks/razorpay` | Razorpay only (raw-body signature-verified) | Authoritative payment/refund status writer; no session cookie. |
| GET | `/admin/donations` | admin | Search, status/date filters, pagination, and net-received summary. Donor PII is admin-only. |
| GET | `/admin/donations/:id` | admin | Full transaction detail incl. category, Razorpay IDs and `statusHistory`; PAN is returned only to Super Admin. |
| PATCH | `/admin/donations/:id/note` | admin | Updates only an internal note; financial fields/status cannot be written through admin routes. |
| GET | `/admin/donations/:id/receipt` | admin | Receipt data for paid or partially refunded donations; no unsupported tax claim. |
| GET | `/admin/donations/export` | superadmin | Filtered CSV export; formula-injection-safe and includes refund totals. |

The backend enforces integer INR amounts from ₹50 to ₹5,00,000, validated donor name/email/phone fields, an existing donation category, optional PAN format, and a finite configured amount range. PAN is excluded from default database selections, donation lists, public status, receipts and CSV exports; only Super Admin detail requests explicitly select it. Razorpay is optional at startup; order creation returns 503 when test credentials are absent. Startup rejects any non-empty `RAZORPAY_KEY_ID` that does not start with `rzp_test_`.

### 7.1 Earlier proposal notes (superseded)

This endpoint exists purely to let the browser show an immediate "thank you" screen without waiting for Razorpay's webhook (which can lag by seconds). Its logic:
1. Recompute `HMAC-SHA256(razorpayOrderId + "|" + razorpayPaymentId, RAZORPAY_KEY_SECRET)` and compare to the submitted `razorpaySignature` (Razorpay's documented checkout-callback verification method).
2. On match: set `razorpaySignatureVerified: true` and return a success response to the browser **for display purposes only**.
3. **It never sets `status: "paid"` itself.** That write happens exclusively in the webhook handler (§7.2). If the webhook hasn't arrived yet when `/verify` runs, the browser shows "payment received, confirming..." rather than a final "paid" state, and the admin dashboard will show `created`/`pending` until the webhook lands (typically within a few seconds).
4. On signature mismatch: respond with an error and do **not** touch the Donation document — a forged/tampered callback must never be able to influence stored state at all, not even to flip a cosmetic flag.

### 7.2 Earlier webhook proposal notes (superseded)

1. **Raw body required**: this route needs the unparsed request body for signature verification, so Express must mount `express.raw({ type: "application/json" })` scoped to this one path, registered *before* the global `express.json()` middleware applies to other routes.
2. Verify `X-Razorpay-Signature` header against `HMAC-SHA256(rawBody, RAZORPAY_WEBHOOK_SECRET)`. Mismatch → `400`, no state change, logged as a potential spoofing attempt.
3. Parse the event `type`:
   - `payment.captured` → find `Donation` by `razorpayOrderId`, set `status: "paid"`, `razorpayPaymentId`, append to `statusHistory`.
   - `payment.failed` → set `status: "failed"`, `failureReason` from `error_description`, append to `statusHistory`.
   - `refund.processed` (or `payment.refunded`) → set `status: "refunded"`, `razorpayRefundId`, append to `statusHistory`. Refunds are **always** foundation-initiated from the Razorpay dashboard directly (there is no "refund" button in the FAF admin panel for MVP) — this webhook only ever *reflects* a refund that already happened, it never *triggers* one.
4. **Duplicate-delivery guard**: before applying any state change, check whether the event's unique id is already in `Donation.webhookEventIds`. If present, respond `200` immediately and do nothing further — Razorpay's own retry behavior (it retries on anything but a `2xx`) means this check must run first, every time, not just as a best-effort optimization.
5. Always respond `200` once the event is durably processed (or recognized as a duplicate) — a non-2xx response makes Razorpay retry, which is correct behavior for genuine transient failures but must not be confused with "reject this payment."
6. This handler runs with **no cookie/session auth** (Razorpay can't present one) — its only trust boundary is the signature check in step 2. It must never be reachable with a weaker check (e.g. "trust if `Content-Type` looks right") under any circumstance.

### 7.3 Current implemented behavior

- Checkout verification sets a signature-verified flag and `pending`; it never marks a donation paid. Bad signatures return 400 without mutating records.
- `payment.captured`/`order.paid` are accepted only after amount-in-paise and `INR` currency match the server-created order. Payment IDs and refund IDs are unique.
- Webhook idempotency uses the `X-Razorpay-Event-Id` header or raw-body SHA-256 fallback and a `WebhookEvent` processing ledger. Completed duplicates return 200; active work returns 503; retryable failures release the processing entry. A processing lease older than two minutes can be reclaimed.
- Refund events record refund ID/amount history. Partial refunds remain `partially_refunded`; only full accumulated refunds become `refunded`.
- Public donation status uses an unpredictable token returned at order creation and stores only its SHA-256 hash. Status responses exclude donor email and phone. Receipts contain no tax-exemption or other unsupported legal claims.
- Live Razorpay keys are rejected by backend startup validation. No test key or webhook secret is configured in the current environment, so gateway end-to-end testing remains blocked.

## 8. Contact

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/public/contact` | public, rate-limited | Validates and stores a contact submission in MongoDB. |
| GET | `/admin/contact-submissions` | admin | Lists submissions. |
| GET | `/admin/contact-submissions/:id` | admin | Submission details. |
| PATCH | `/admin/contact-submissions/:id/status` | admin | Updates submission status. |
| DELETE | `/admin/contact-submissions/:id` | superadmin | Deletes a submission. |

Contact submission fields and status values are enforced by backend Zod validators. The public route returns success only after MongoDB confirms persistence; admin operations require an authenticated role.

## 9. Media Upload

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/admin/uploads/:module` | admin | `multipart/form-data` field `image`; validated and re-encoded with Sharp; returns URL, filename and dimensions |
| DELETE | `/admin/uploads/:module/:filename` | admin | Deletes only when no content record references the file; returns `409` while referenced |

- File type allow-list (`image/jpeg, image/png, image/webp`), 5 MB upload limit, pixel-dimension checks, signature sniffing, and Sharp re-encoding are enforced. Upload modules are allow-listed and stored under `backend/uploads`.
- Reference checks cover the image-bearing CMS models and nested Page sections/SEO metadata before replacement or deletion. Production durability still requires persistent external storage or a persistent volume.

## 10. Settings

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/public/settings` | public | Non-sensitive contact details and social links |
| GET | `/admin/settings` | admin | Full document |
| PUT | `/admin/settings` | admin | Update contact details and HTTPS social links (upsert the single `key:"global"` row) |

## 11. Dashboard

The admin dashboard is provided by the Next.js admin UI and its resource APIs. Donation totals are included in the `/admin/donations` list response metadata; there is no separate dashboard aggregate endpoint.

## 12. Cross-cutting Middleware

- **`auth.js`**: verifies the BFF-forwarded JWT bearer token, attaches `req.admin`; role gates protect superadmin-only actions.
- **Rate limiting**: global API rate limiting plus route-specific limits on authentication, donations and public submissions.
- **`validate.js`**: applies Zod schemas per route and returns `400` on invalid input.
- **`errorHandler.js`**: single final error middleware, never leaks stack traces in production responses, logs server-side.
- **CORS**: exact `FRONTEND_URL` origin and `credentials: false`; admin auth is server-to-server through the Next.js BFF.
- **CSRF**: mutating admin BFF requests require an exact `Origin` match to the frontend request origin.
- **Security headers**: `helmet()` on the Express app.
- **Input validation**: strict request schemas and allow-listed resource paths; no client-supplied Mongo filters are passed through to Mongoose.
