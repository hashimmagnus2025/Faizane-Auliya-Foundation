import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { adminUserCreateSchema, adminUserUpdateSchema } from "../validators/adminUser.validators.js";
import { list, create, update } from "../controllers/adminUser.controller.js";

// Admin-account management is superadmin-only, end to end — unlike content
// resources, there is no editor-level access at all here.
export const adminUserRouter = Router();
adminUserRouter.use(requireAuth, requireRole("superadmin"));

adminUserRouter.get("/", asyncHandler(list));
adminUserRouter.post("/", validateBody(adminUserCreateSchema), asyncHandler(create));
adminUserRouter.put("/:id", validateBody(adminUserUpdateSchema), asyncHandler(update));
