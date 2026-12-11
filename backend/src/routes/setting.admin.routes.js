import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { settingsUpdateSchema } from "../validators/content.validators.js";
import { getAdmin, update } from "../controllers/setting.admin.controller.js";

export const settingAdminRouter = Router();
settingAdminRouter.use(requireAuth);

settingAdminRouter.get("/", asyncHandler(getAdmin));
settingAdminRouter.put("/", validateBody(settingsUpdateSchema), asyncHandler(update));
