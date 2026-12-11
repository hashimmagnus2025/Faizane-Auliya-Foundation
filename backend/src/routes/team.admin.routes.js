import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { teamCreateSchema, teamUpdateSchema, reorderSchema } from "../validators/content.validators.js";
import { listAdmin, create, update, remove, reorder } from "../controllers/team.admin.controller.js";

export const teamAdminRouter = Router();
teamAdminRouter.use(requireAuth);

teamAdminRouter.get("/", asyncHandler(listAdmin));
teamAdminRouter.post("/", validateBody(teamCreateSchema), asyncHandler(create));
teamAdminRouter.patch("/reorder", validateBody(reorderSchema), asyncHandler(reorder));
teamAdminRouter.put("/:id", validateBody(teamUpdateSchema), asyncHandler(update));
teamAdminRouter.delete("/:id", requireRole("superadmin"), asyncHandler(remove));
