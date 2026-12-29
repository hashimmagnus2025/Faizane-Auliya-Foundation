import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { pressReleaseCreateSchema, pressReleaseUpdateSchema } from "../validators/cms.validators.js";
import { reorderSchema } from "../validators/content.validators.js";
import { listAdmin, create, update, remove, reorder } from "../controllers/pressRelease.admin.controller.js";

export const pressReleaseAdminRouter = Router();
pressReleaseAdminRouter.use(requireAuth);

pressReleaseAdminRouter.get("/", asyncHandler(listAdmin));
pressReleaseAdminRouter.post("/", validateBody(pressReleaseCreateSchema), asyncHandler(create));
pressReleaseAdminRouter.patch("/reorder", validateBody(reorderSchema), asyncHandler(reorder));
pressReleaseAdminRouter.put("/:id", validateBody(pressReleaseUpdateSchema), asyncHandler(update));
pressReleaseAdminRouter.delete("/:id", requireRole("superadmin"), asyncHandler(remove));
