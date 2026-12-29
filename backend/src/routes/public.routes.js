import { Router } from "express";
import {
  listActivities,
  listTeam,
  listGallery,
  getPage,
  getSettings,
  listTestimonials,
  listImpactStats,
  listSchemes,
  listPressReleases,
} from "../controllers/public.controller.js";
import { Page } from "../models/Page.js";
import { ApiError } from "../utils/ApiError.js";

export const publicRouter = Router();

publicRouter.get("/activities", listActivities);
publicRouter.get("/team", listTeam);
publicRouter.get("/gallery", listGallery);
publicRouter.get("/settings", getSettings);
publicRouter.get("/testimonials", listTestimonials);
publicRouter.get("/impact-stats", listImpactStats);
publicRouter.get("/schemes", listSchemes);
publicRouter.get("/press-releases", listPressReleases);

publicRouter.get("/pages/:slug", (req, res, next) => {
  const validSlugs = Page.schema.path("slug").enumValues;
  if (!validSlugs.includes(req.params.slug)) {
    next(new ApiError(404, "Unknown page."));
    return;
  }
  getPage(req, res, next);
});
