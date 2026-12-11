import express from "express";
import helmet from "helmet";
import cors from "cors";

import { env } from "./config/env.js";
import { UPLOADS_ROOT, ensureUploadDirs } from "./config/uploadPaths.js";
import { apiRateLimiter } from "./middleware/rateLimiter.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { healthRouter } from "./routes/health.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { uploadRouter } from "./routes/upload.routes.js";
import { publicRouter } from "./routes/public.routes.js";
import { activityAdminRouter } from "./routes/activity.admin.routes.js";
import { teamAdminRouter } from "./routes/team.admin.routes.js";
import { galleryAdminRouter } from "./routes/gallery.admin.routes.js";
import { pageAdminRouter } from "./routes/page.admin.routes.js";
import { settingAdminRouter } from "./routes/setting.admin.routes.js";
import { donationPublicRouter } from "./routes/donation.public.routes.js";
import { donationWebhookRouter } from "./routes/donation.webhook.routes.js";
import { donationAdminRouter } from "./routes/donation.admin.routes.js";
import { donationTierAdminRouter } from "./routes/donationTier.admin.routes.js";
import { donationCategoryAdminRouter } from "./routes/donationCategory.admin.routes.js";
import { testimonialAdminRouter } from "./routes/testimonial.admin.routes.js";
import { impactStatAdminRouter } from "./routes/impactStat.admin.routes.js";
import { schemeAdminRouter } from "./routes/scheme.admin.routes.js";
import { contactSubmissionRouter } from "./routes/contactSubmission.routes.js";
import { adminUserRouter } from "./routes/adminUser.routes.js";

/**
 * Builds the configured Express app — no listen(), no database connection.
 * Kept separate from server.js so the HTTP layer (routes, middleware, error
 * handling) can be exercised in tests without requiring a live MongoDB
 * connection or binding a real port at module-load time.
 */
export function createApp() {
  ensureUploadDirs();

  const app = express();

  app.use(helmet());

  // Uploaded images are public assets (team/gallery/activity photos) loaded
  // directly by the browser via <img>/next/image from the frontend's
  // origin — a different origin than this API in dev (and likely in
  // production too). Helmet's default Cross-Origin-Resource-Policy is
  // same-origin, which would make browsers BLOCK exactly that cross-origin
  // <img> load. Overridden only for this one route, not the JSON API.
  // Mounted before the rate limiter too — image loads on a gallery page
  // shouldn't compete with the API's request budget.
  app.use(
    "/uploads",
    (req, res, next) => {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      next();
    },
    express.static(UPLOADS_ROOT, { dotfiles: "deny", fallthrough: false }),
  );

  // Exact allowed origin only — never a wildcard. `credentials` stays false:
  // Phase 2 confirmed Option B (Next.js BFF proxy) from
  // FAF_FULLSTACK_ARCHITECTURE.md §4.6 — the browser never calls this API
  // directly for admin auth. The Next.js server calls it server-to-server
  // and forwards the admin's JWT via an `Authorization: Bearer` header
  // (verified independently here, see middleware/auth.js), not a cookie,
  // so there is nothing for `credentials: true`/cross-site cookies to do.
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: false,
    }),
  );

  // Mounted BEFORE express.json() so req.body for this one path is the raw
  // Buffer the Razorpay signature was computed over — a JSON.parse +
  // re-serialize round trip would not reproduce identical bytes and would
  // make every webhook signature check fail. Nothing else is affected:
  // express.json() below still parses every other route normally, since
  // this middleware only matches this exact path and always ends the
  // response itself (it never calls next() through to the json parser).
  app.use("/api/webhooks", express.raw({ type: "*/*", limit: "1mb" }), donationWebhookRouter);

  app.use(express.json({ limit: "1mb" }));

  app.use(apiRateLimiter);

  app.use("/api", healthRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/admin/uploads", uploadRouter);
  app.use("/api/admin/activities", activityAdminRouter);
  app.use("/api/admin/team", teamAdminRouter);
  app.use("/api/admin/gallery", galleryAdminRouter);
  app.use("/api/admin/pages", pageAdminRouter);
  app.use("/api/admin/settings", settingAdminRouter);
  app.use("/api/admin/donations", donationAdminRouter);
  app.use("/api/admin/donation-tiers", donationTierAdminRouter);
  app.use("/api/admin/donation-categories", donationCategoryAdminRouter);
  app.use("/api/admin/testimonials", testimonialAdminRouter);
  app.use("/api/admin/impact-stats", impactStatAdminRouter);
  app.use("/api/admin/schemes", schemeAdminRouter);
  app.use("/api/admin/contact-submissions", contactSubmissionRouter.adminRouter);
  app.use("/api/admin/admins", adminUserRouter);
  app.use("/api/public/donations", donationPublicRouter);
  app.use("/api/public/contact", contactSubmissionRouter.publicRouter);
  app.use("/api/public", publicRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
