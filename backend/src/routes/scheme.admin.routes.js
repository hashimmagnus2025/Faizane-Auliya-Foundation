import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { schemeCreateSchema, schemeUpdateSchema } from "../validators/cms.validators.js";
import { reorderSchema } from "../validators/content.validators.js";
import { listAdmin, create, update, remove, reorder } from "../controllers/scheme.admin.controller.js";

export const schemeAdminRouter = Router();
schemeAdminRouter.use(requireAuth);

schemeAdminRouter.get("/", asyncHandler(listAdmin));
schemeAdminRouter.post("/", validateBody(schemeCreateSchema), asyncHandler(create));
schemeAdminRouter.patch("/reorder", validateBody(reorderSchema), asyncHandler(reorder));
schemeAdminRouter.put("/:id", validateBody(schemeUpdateSchema), asyncHandler(update));
schemeAdminRouter.delete("/:id", requireRole("superadmin"), asyncHandler(remove));
