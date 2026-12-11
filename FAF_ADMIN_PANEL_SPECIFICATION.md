# FAF Admin Panel Specification (Proposal)

Status: proposal only, no admin UI built yet. Lives at `/admin` inside the existing Next.js app, reusing the current design system (Tailwind tokens, `Button`, `Container`, `Section`, `SectionHeading` primitives) so it looks like it belongs to the same product, not a bolted-on generic dashboard.

---

## 1. Access & Layout

- `/admin/login` — public route, email+password form.
- `/admin/*` (everything else) — protected by a Next.js middleware (`middleware.ts`) that checks for the admin session cookie and redirects to `/admin/login` if absent; the backend independently re-validates on every API call (defense in depth — the frontend check is UX only, never the real security boundary).

### 1.1 Login call path (correction — depends on the cross-origin decision)

Per `FAF_FULLSTACK_ARCHITECTURE.md` §4.6, the login form does **not** necessarily post straight to the Express backend's public URL:
- If **Option B (BFF proxy, default)** is used: the form posts to the Next.js app's own `/api/auth/login` route, which is a Route Handler that forwards to Express internally and sets the session cookie on the frontend's own response. From the browser's perspective, this is an ordinary same-origin form submit — no CORS, no cross-site cookie question.
- If **Option A (custom subdomains)** is later adopted: the form posts directly to `https://api.fafnashik.com/api/auth/login` with `credentials: "include"`, and the cookie is scoped to `.fafnashik.com`.
- Either way, the login/logout test sequence in the architecture doc §4.6 must pass before this screen is considered done.
- Persistent left sidebar nav (desktop) / collapsible drawer (mobile): Dashboard, Pages, Activities, Team, Gallery, Testimonials, Donations, Messages, Settings, Logout.
- Top bar: foundation name/logo, logged-in admin name, role badge.

## 2. A. Dashboard (`/admin`)

Cards:
- **Donation totals**: total paid (₹), total pending (₹), count paid, count pending — from `GET /admin/donations/summary`.
- **Recent donations**: last 5, with name, amount, status chip, timestamp — link to full Donations list.
- **Recent contact messages**: last 5 unread, with name/subject/snippet — link to Messages inbox.
- **Content overview**: counts per collection — "6 Activities (6 published)", "7 Team members (7 published)", "21 Gallery photos", "0 Testimonials (0 approved)" — gives an honest at-a-glance state, including when something is genuinely empty (e.g. testimonials today).

No chart library needed for MVP — numeric cards plus a simple list are sufficient and match the brief's literal requirements; a trend chart can be a later enhancement, not blocking.

## 3. B. Page Management (`/admin/pages`)

- List of the 5 fixed page slugs (Home, About, Mission & Vision, Contact Info, Footer), each opening an edit form.
- **Home** form fields, now fully enumerated (correction — the first pass only mentioned the hero and missed two other hardcoded blocks): hero overline, 3-line hero heading, hero description, hero image, hero stat strip (list of value/label pairs — `Hero.tsx`'s "300+ students supported" row), intro heading/body, **4 trust-pillar cards** (icon + title + body — currently hardcoded inside `WhySupport.tsx`, each icon chosen from the same lucide allow-list as Activities), donate-CTA heading/body, SEO title/description.
- **About** form fields: story copy (currently `Introduction.tsx`'s paragraph + `foundation.description`), focus areas list.
- **Impact & Schemes** (new tab under Page Management, correction — see §C.1 below): the 4 impact statistics and 6 government schemes, both currently hardcoded in `content/impact.ts` and reused across the Home, Activities, and Testimonials pages.
- **Mission & Vision** form fields: mission text, vision text (currently `foundation.mission`/`foundation.vision` in `content/site.ts`).
- **Contact Info** form fields: phone, email, address, hours (nullable — shows "not yet provided" until filled, never fabricated).
- **Footer** form fields: footer description, social links (label/href/icon triplets).
- Every form: **Save** (PUT to `/admin/pages/:slug`), inline validation errors, "last updated" timestamp, unsaved-changes guard.

## 4. C. Activities Management (`/admin/activities`)

- Table: icon preview, title, slug, published toggle, order, actions (edit/delete).
- Drag-to-reorder (updates `order` via `PATCH /admin/activities/reorder`) or up/down arrow buttons as a simpler fallback for MVP.
- Create/Edit form: title, slug (auto-generated from title, editable), description (textarea), icon (dropdown of the allow-listed lucide icons, rendered with live preview), image upload (Cloudinary), published toggle.
- Delete: confirmation modal ("This removes the activity from the public Activities page immediately").

## 4.1 C.1 Impact Statistics & Government Schemes (correction — closes a content-coverage gap)

Not one of the brief's original lettered modules, but required to satisfy "Impact statistics" in the dynamic-content list and to remove the last hardcoded data source (`content/impact.ts`) feeding three different pages.

- Two simple ordered lists, each editable inline (no separate create page needed — these are short, bounded lists):
  - **Impact statistics**: value, suffix, label, source — 4 rows today.
  - **Government schemes**: name, detail, reach — 6 rows today.
- Reorder via up/down controls (same pattern as Activities).
- A visible note on this screen: "These figures appear on the Home, Activities, and Testimonials pages — changing a value here updates it everywhere it's shown." (Prevents an admin from assuming they need to edit it three times, and signals the single-source-of-truth model.)

## 5. D. Team Management (`/admin/team`)

- Table: photo thumbnail, name, role, "President" badge if applicable, published toggle, order, actions.
- Create/Edit form: name, role, bio (optional textarea — matches today's reality that only the President has a bio), photo upload, "Set as President" toggle (with a confirming note that this unsets the current one), published toggle.
- Reorder same pattern as Activities.

## 6. E. Gallery Management (`/admin/gallery`)

- Grid view (thumbnails), not a table — more natural for photo management.
- **Multi-upload**: drag-and-drop multiple files at once → each becomes a Gallery doc with empty caption/category, admin fills in afterward.
- Per-image inline edit: caption, category (free-text or dropdown of existing categories), published toggle.
- Delete with confirmation (also removes the Cloudinary asset).
- Reorder via drag or a "move to position" input (21+ images makes button-only reordering tedious — drag-and-drop grid reorder is worth the extra effort here specifically).

## 7. F. Testimonials Management (`/admin/testimonials`)

- Tabs: **Pending** (incl. any public self-submissions) / **Approved** / **Rejected**.
- Each row: name, role, quote excerpt, photo thumbnail if present, source badge ("Admin" / "Public submission"), action buttons: Approve, Reject, Edit, Delete.
- Create form (admin-authored testimonial): name, role, quote, photo upload, straight to Approved or Pending per admin choice.
- **Hard rule surfaced in the UI itself**: a persistent note on this page — "Only real, consented testimonials. Never approve a quote that hasn't been verified with the person named." This keeps the no-fabrication policy visible to whoever operates the panel, not just enforced in code.

## 8. G. Donations Management (`/admin/donations`)

- Filterable/sortable table: date, donor name, email, amount, status chip (created/pending/paid/failed/refunded), Razorpay payment ID (truncated, click to copy).
- Filters: status dropdown, date range picker, search by name/email.
- Row click → detail panel: full donor info, message, full Razorpay order ID + payment ID, signature-verified flag, a literal **status timeline** (rendered from `statusHistory` — "Created → Paid (via webhook, payment.captured) → —" or "...→ Refunded (via webhook)"), and an internal-notes field (the *only* editable field on this screen).
- **Export to CSV** button → calls `/admin/donations/export.csv` with current filters applied, triggers browser download. Export itself requires an active admin session — there is no unauthenticated export link.
- **No manual "mark as paid" or "mark as refunded" control exists anywhere in this UI.** Status is 100% derived from verified Razorpay webhook events (API doc §7.2); the admin panel is read-only with respect to financial state, by construction, not merely by convention — the underlying `PUT /admin/donations/:id` endpoint rejects any attempt to send a `status` field at all. Refunds are initiated from the Razorpay dashboard directly by whoever at the foundation has access there; this panel only ever reflects that a refund webhook was received.

## 9. H. Contact Messages (`/admin/messages`)

- Inbox-style list: unread messages bolded/highlighted, read messages dimmed.
- Filter: All / Unread / Read.
- Row click → detail view: full message, sender contact info, a "mailto" quick-reply link (reuses the same honest pattern as the existing public `ContactForm.tsx` — admin replies via their own email client, no in-panel email sending for MVP).
- Mark as read/unread toggle, delete with confirmation.

## 10. I. Settings (`/admin/settings`, superadmin only)

- Foundation identity: name, short name, city/state/country, registration number, registered year, services-since year.
- Logo upload (replaces the Cloudinary asset; the *original* logo file in `public/media/` is never altered — this only changes which asset the live site serves, and any replacement requires explicit foundation approval before upload, per the no-logo-alteration constraint).
- Social links editor (label/href/icon, add/remove rows).
- Donation settings: external form URL, UPI ID, QR image upload, bank details, and **suggested donation tiers** (amount + note pairs — correction: this list currently exists twice, hardcoded identically in both `DonateCta.tsx` and `app/donate/page.tsx`; this screen becomes the single editable source feeding both) — each of the pending-verification fields visibly marked "Not yet provided — pending verification" when empty, exactly matching the current `app/donate/page.tsx` UI behavior, so an empty Settings field renders the same honest placeholder on the public site instead of breaking the page.
- Admin account management (superadmin only): list of admins, invite new admin (sets temp password via a one-time setup link — see implementation plan §Auth bootstrap), deactivate/reactivate, role change.

## 11. Cross-cutting UI/UX requirements

- **Loading states**: skeleton rows/cards while fetching, not blank screens.
- **Empty states**: reuse the existing `components/ui/EmptyState` pattern already built for the public Testimonials page (icon + title + body + optional CTA) for any admin list with zero items.
- **Error states**: inline error banner (reusing the `AlertCircle` pattern already used in `ContactForm.tsx`) with a retry action, never a silent failure.
- **Optimistic UI** only where safe (reorder, toggle published) — all content-changing actions still confirm with the server response before marking "saved".
- **Responsive**: usable on a tablet at minimum (foundation staff likely administering from varied devices); mobile-first table-to-card collapsing pattern for the Donations/Activities/Team tables.
- **Accessibility**: this project already runs `@axe-core/playwright` checks on the public site (Phase 7 QA) — the same automated a11y check should run against `/admin` routes once built, not just the public pages.

## 12. Role-based permissions (MVP scope)

| Action | editor | superadmin |
|---|---|---|
| View dashboard | ✅ | ✅ |
| Manage Pages/Activities/Team/Gallery/Testimonials/Messages | ✅ | ✅ |
| View Donations | ✅ | ✅ |
| Export Donations CSV | ✅ | ✅ |
| Manage Settings | ❌ | ✅ |
| Manage other Admin accounts | ❌ | ✅ |

A two-role model is enough for the brief's "role-based permissions if multiple admin roles are required" — no need for a granular permissions matrix at this stage.
