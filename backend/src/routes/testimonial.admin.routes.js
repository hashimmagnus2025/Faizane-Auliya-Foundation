import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { testimonialCreateSchema, testimonialUpdateSchema } from "../validators/cms.validators.js";
import { reorderSchema } from "../validators/content.validators.js";
import { listAdmin, create, update, remove, reorder } from "../controllers/testimonial.admin.controller.js";

export const testimonialAdminRouter = Router();
testimonialAdminRouter.use(requireAuth);

testimonialAdminRouter.get("/", asyncHandler(listAdmin));
testimonialAdminRouter.post("/", validateBody(testimonialCreateSchema), asyncHandler(create));
testimonialAdminRouter.patch("/reorder", validateBody(reorderSchema), asyncHandler(reorder));
testimonialAdminRouter.put("/:id", validateBody(testimonialUpdateSchema), asyncHandler(update));
testimonialAdminRouter.delete("/:id", requireRole("superadmin"), asyncHandler(remove));
