import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { pageUpdateSchemaForSlug } from "../validators/content.validators.js";
import { getAdmin, update } from "../controllers/page.admin.controller.js";
import { Page } from "../models/Page.js";
import { ApiError } from "../utils/ApiError.js";

export const pageAdminRouter = Router();
pageAdminRouter.use(requireAuth);

pageAdminRouter.get("/:slug", asyncHandler(getAdmin));
pageAdminRouter.put(
  "/:slug",
  (req, res, next) => {
    if (!Page.schema.path("slug").enumValues.includes(req.params.slug)) {
      return next(new ApiError(404, "Unknown page."));
    }
    return validateBody(pageUpdateSchemaForSlug(req.params.slug))(req, res, next);
  },
  asyncHandler(update),
);
