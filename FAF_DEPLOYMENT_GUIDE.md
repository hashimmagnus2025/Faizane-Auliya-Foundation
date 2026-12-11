# FAF Deployment and Production Readiness

## Current status

- The project is a Next.js + Express + MongoDB application with the Next.js same-origin BFF, admin CMS and donation APIs.
- No production provider, production domain, production MongoDB cluster, persistent image store, Razorpay credentials or monitoring service is configured here.
- No deployment, DNS change or live payment configuration has been performed.
- Razorpay TEST MODE is enforced: the backend rejects any configured `RAZORPAY_KEY_ID` that does not start with `rzp_test_`.

## Application layout

- `frontend/`: Next.js website, server-rendered CMS content, Admin Panel and BFF. Run with `npm run dev`; production uses `npm run build` then `npm run start`.
- `backend/`: Express API, authentication/RBAC, MongoDB models, uploads and payment webhooks. Run with `npm run dev` or `npm start`.
- Browser admin requests use the same-origin Next.js BFF. The httpOnly JWT cookie is not sent to Express; the BFF forwards a bearer token over server-to-server HTTP(S).
- Public content and asset requests use `NEXT_PUBLIC_BACKEND_ASSET_URL`; the private BFF uses `BACKEND_INTERNAL_URL`.

## Required environment variables

Never commit `.env` files, print their values to logs, or place server-only secrets in `NEXT_PUBLIC_*` variables. Use each host's encrypted secret manager.

### Backend

| Variable | Required | Production guidance |
|---|---:|---|
| `NODE_ENV` | Yes | Set to `production`. |
| `PORT` | Host-specific | Use the port provided by the host. |
| `MONGODB_URI` | Yes | Use a production database/user with least privilege; restrict network access. |
| `FRONTEND_URL` | Yes | Exact HTTPS frontend origin; no wildcard. Express CORS uses `credentials: false` because admin auth is BFF-based. |
| `JWT_SECRET` | Yes | Generate a unique high-entropy secret, 32+ characters. Rotate through a planned session invalidation. |
| `JWT_EXPIRES_IN` | No | Choose a short operationally appropriate lifetime. |
| `RAZORPAY_KEY_ID` | Optional | TEST MODE only; must start with `rzp_test_`. Never set a live key in this application without explicit owner approval and a separate reviewed change. |
| `RAZORPAY_KEY_SECRET` | Optional | Razorpay TEST MODE secret; backend only. |
| `RAZORPAY_WEBHOOK_SECRET` | Optional | Secret for the configured TEST MODE webhook; backend only. |

### Frontend

| Variable | Required | Production guidance |
|---|---:|---|
| `BACKEND_INTERNAL_URL` | Yes | Server-only backend origin reachable from the Next.js runtime. Never prefix with `NEXT_PUBLIC_`. |
| `NEXT_PUBLIC_BACKEND_ASSET_URL` | Yes | Public HTTPS backend origin used by browser public APIs and uploaded images. |

## Domain, HTTPS, cookies and CORS

1. Select the hosting providers and confirm the canonical domain before deployment; this repository does not assume a provider.
2. Terminate HTTPS at the hosting platform or reverse proxy for both frontend and public backend endpoints. Enable HTTP-to-HTTPS redirects and choose one canonical `www` policy at the host/DNS layer.
3. Configure `FRONTEND_URL` to the exact HTTPS frontend origin. Do not use wildcard origins.
4. Configure `BACKEND_INTERNAL_URL` for server-to-server calls and `NEXT_PUBLIC_BACKEND_ASSET_URL` for public browser requests. The latter must serve `/api/public/*` and `/uploads/*` over HTTPS.
5. In production, the admin cookie must remain `HttpOnly`, `Secure`, and `SameSite=Lax`. The Next.js BFF rejects state-changing requests unless the `Origin` exactly matches the request's site origin. Do not proxy admin calls directly from browser to Express.
6. Confirm the hosting platform preserves the original host/protocol headers so Next.js constructs the correct same-origin URL.

## Razorpay TEST MODE readiness

- Add only test-mode key ID/secret to the backend secret manager. The key ID is returned to Checkout by the backend; the key secret and webhook secret must never reach the browser or frontend build.
- Configure the Razorpay TEST MODE webhook only after the backend has a reachable HTTPS URL. Subscribe to `payment.authorized`, `payment.captured`, `payment.failed`, `refund.processed` and/or `payment.refunded` as applicable.
- Set the webhook secret in `RAZORPAY_WEBHOOK_SECRET`, confirm raw-body signature verification, then use Razorpay's documented test flow and webhook delivery logs to verify pending, paid, failed, duplicate delivery, amount mismatch and refund behavior.
- Do not mark donations paid from browser callbacks or admin actions. The backend requires a verified webhook and matches captured amount/currency against the order.
- Current environment has no Razorpay credentials or webhook secret; the real gateway flow has not been exercised. Live payments remain disabled.

## Persistent image storage

The current upload service validates/re-encodes images and stores them locally under `backend/uploads`. This is suitable only when the production backend has a durable persistent volume and a single-writer deployment strategy. Ephemeral filesystems or multiple replicas can lose/diverge images.

Before production, choose and implement a persistent object-storage provider or verified persistent volume, preserve upload module paths/URLs, restrict public access to image objects, and test replacement/deletion with cross-model reference protection. Back up uploaded media separately from MongoDB. No storage provider is configured in this repository.

## MongoDB backup and restore plan

1. Enable the provider's managed snapshots/PITR if available and use a dedicated least-privilege backup identity.
2. Additionally schedule encrypted `mongodump --archive --gzip` backups to a separate private storage account; do not save credentials in scripts or repository files.
3. Set a documented retention schedule (daily snapshots plus longer weekly/monthly retention according to the foundation's recovery objectives) and alert on missed backups.
4. Include uploaded media in backups or rely on tested object-store versioning/replication.
5. Perform and record a restore drill into a non-production database before launch and periodically afterward. A backup that has not been restored is not verified.

No automated backup job or restore drill is configured here.

## Logging, monitoring and performance

- The backend currently logs errors to the process console. Before production, add structured, redacted logs, request correlation IDs, uptime/health monitoring and alerts for database, upload, webhook and server errors. Never log donor PII, tokens, signatures or secrets.
- Configure hosting alerts, resource limits and log retention. Rate limiting currently uses process memory; use a shared store if deploying multiple API replicas.
- Public content uses Next.js cache tags, and successful BFF CMS mutations revalidate resource/page-specific tags. Confirm cache invalidation from the deployed frontend after every CMS group.
- Measure production Core Web Vitals and API response times after deployment; local build/lab measurements are not field results.

## Backups, SEO and operational checklist

- Review `FAF_API_DOCUMENTATION.md` and `FAF_DATABASE_SCHEMA.md` for implemented route/model contracts.
- Verify `/robots.txt`, `/sitemap.xml`, canonical URLs, page metadata, JSON-LD and public 404 behavior on the chosen domain.
- Verify uploaded media, admin login/session renewal, role permissions, contact submissions and all CMS cache invalidation in a staging environment.
- Confirm HTTPS, cookie attributes, exact CORS origin, BFF same-origin enforcement, rate limiting, database network restrictions, backups, restore, monitoring and log redaction.
- Run backend tests: `cd backend` then `npm test`.
- Run frontend checks: `cd frontend` then `npm run typecheck`, `npm run lint` and `npm run build`. Do not run `next build` while `next dev` is using the same `.next` directory; stop the dev server only with the owner's approval.
- Run browser E2E and desktop/tablet/mobile checks against a staging deployment. No complete Admin browser E2E, production payment test, or cross-device verification is claimed by this document.
- Do not deploy, change DNS, switch Razorpay to live mode, or modify production without explicit approval.
