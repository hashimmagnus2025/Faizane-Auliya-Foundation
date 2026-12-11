import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { activityCreateSchema, activityUpdateSchema, reorderSchema } from "../validators/content.validators.js";
import { listAdmin, create, update, remove, reorder } from "../controllers/activity.admin.controller.js";

export const activityAdminRouter = Router();
activityAdminRouter.use(requireAuth);

activityAdminRouter.get("/", asyncHandler(listAdmin));
activityAdminRouter.post("/", validateBody(activityCreateSchema), asyncHandler(create));
activityAdminRouter.patch("/reorder", validateBody(reorderSchema), asyncHandler(reorder));
activityAdminRouter.put("/:id", validateBody(activityUpdateSchema), asyncHandler(update));
activityAdminRouter.delete("/:id", requireRole("superadmin"), asyncHandler(remove));
