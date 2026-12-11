# FAF Foundation Security Review

## Scope and status

This review covers the current Next.js + Express + MongoDB application, including the same-origin Admin BFF, CMS, file uploads, public contact submissions and Razorpay donation flow. It is an application-level code review, not a penetration test or hosting-provider audit.

Three HIGH findings were identified and fixed. No live payment credentials are configured and no deployment was performed.

## Findings and remediation

| # | Severity | Finding | Resolution |
|---|---|---|---|
| 1 | HIGH | Admin-editable contact address was embedded in a JSON-LD script using raw `JSON.stringify`, enabling persistent script-tag breakout if an editor saved HTML. | Added `serializeJsonLd`, which escapes HTML-significant characters and Unicode line separators before embedding. Focused test confirms a `</script>` payload cannot break out and decoded JSON retains the original text. |
| 2 | HIGH | Mutating same-origin admin BFF requests had no Origin/CSRF validation; `SameSite=Lax` alone was not a sufficient defense for sibling-origin requests. | Every non-GET generic admin BFF mutation now requires exact equality between request `Origin` and the Next.js request origin. Focused tests cover exact match, sibling origin and missing Origin. |
| 3 | HIGH | The dedicated upload BFF routes took precedence over the generic catch-all, bypassing its Origin, module and filename checks. A crafted authenticated delete could target a file through an unvalidated path. | The explicit upload routes now enforce exact-origin checks, an upload-module allow-list, UUID image filenames for deletion, and one-file/5 MB multipart limits. Production probes returned 403 for cross-origin mutations and 404 for invalid or traversal paths. |

## Existing safeguards verified in code

- Admin JWT is kept in an `HttpOnly` cookie at Next.js. The browser does not receive the JWT; Next.js forwards it server-to-server to Express as a bearer token.
- Admin routes independently authenticate and enforce Super Admin/Editor roles. Financial donation status and Razorpay identifiers are not writable through admin APIs.
- Express uses Helmet, exact configured CORS origin with credentials disabled, Zod request validation, general API rate limiting and stricter login/donation/contact limits.
- CMS page bodies and editable settings are allow-listed and validated. Public lists return published/approved content only.
- Upload handling allow-lists modules at both BFF and backend layers, limits size/dimensions, sniffs file signatures, re-encodes with Sharp, and checks image references across CMS records before deletion.
- Donation key IDs are restricted to `rzp_test_` or blank. Checkout HMACs use strict hex validation and constant-time comparison. Invalid signatures do not mutate a donation. Webhook HMAC verification uses the exact raw body.
- Only verified webhooks can mark donations paid; captured amount/currency must match the server order. Unique transaction/refund IDs, an event processing ledger, status history and cumulative partial-refund handling protect financial state.
- Public donation status requires a high-entropy token whose hash is stored; public responses do not disclose donor email or phone. CSV export is Super Admin-only and neutralizes spreadsheet formula prefixes.
- Donation receipts contain no unsupported tax-exemption or other legal claims.

## Production risks and manual controls still required

1. **Payments are not end-to-end verified:** no Razorpay TEST MODE key ID/secret or webhook secret is configured. Add test credentials only through a secret manager, configure a test webhook on an HTTPS endpoint, then exercise captured, failed, duplicate and refund cases. Live keys are rejected and must stay disabled.
2. **Local upload storage is not production-durable:** current files are stored under `backend/uploads`. Implement persistent object storage or a verified persistent volume and test multi-instance behavior before production.
3. **Backups are not automated:** enable managed MongoDB snapshots/PITR, encrypted offsite backups, retention and restore drills. Include media in the backup plan.
4. **Monitoring is not configured:** backend errors currently go to process logs. Add structured, redacted logs, correlation IDs, uptime/webhook/database alerts and log retention. Never log donor PII, tokens or secrets.
5. **Rate-limit state is in process memory:** deploy one API instance or configure a shared limiter store for multiple replicas.
6. **Production environment is unconfigured:** choose providers/domains, configure HTTPS, exact `FRONTEND_URL`, private `BACKEND_INTERNAL_URL`, public asset/API URL, secure cookie behavior, database network rules and provider-level monitoring.
7. **Testing limits:** no configured gateway credentials, full admin-browser CRUD E2E, production deployment, manual penetration test or cross-device verification has been completed.

## Security test evidence

- `frontend/tests/security-helpers.test.mjs`: 3 focused tests passed for JSON-LD script safety, same-origin checks, and upload module/filename validation.
- Full backend suite: 139 passed, 1 skipped, 0 failed. The skipped valid Checkout signature case requires TEST MODE credentials; upload integration includes valid/invalid/oversized files, replacement cleanup, traversal safety, reference protection and static image serving.
- Frontend typecheck, ESLint and the production build passed. Authenticated Super Admin login/logout and read-only admin-route checks passed; no CMS content was changed in the configured remote database.
