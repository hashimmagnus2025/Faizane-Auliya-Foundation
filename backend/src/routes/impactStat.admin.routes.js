import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { impactStatCreateSchema, impactStatUpdateSchema } from "../validators/cms.validators.js";
import { reorderSchema } from "../validators/content.validators.js";
import { listAdmin, create, update, remove, reorder } from "../controllers/impactStat.admin.controller.js";

export const impactStatAdminRouter = Router();
impactStatAdminRouter.use(requireAuth);

impactStatAdminRouter.get("/", asyncHandler(listAdmin));
impactStatAdminRouter.post("/", validateBody(impactStatCreateSchema), asyncHandler(create));
impactStatAdminRouter.patch("/reorder", validateBody(reorderSchema), asyncHandler(reorder));
impactStatAdminRouter.put("/:id", validateBody(impactStatUpdateSchema), asyncHandler(update));
impactStatAdminRouter.delete("/:id", requireRole("superadmin"), asyncHandler(remove));
