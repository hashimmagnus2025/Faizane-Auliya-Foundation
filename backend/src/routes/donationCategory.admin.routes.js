import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  donationCategoryCreateSchema,
  donationCategoryUpdateSchema,
} from "../validators/donation.validators.js";
import {
  listAdmin,
  create,
  update,
  remove,
} from "../controllers/donationCategory.admin.controller.js";

export const donationCategoryAdminRouter = Router();
donationCategoryAdminRouter.use(requireAuth);

donationCategoryAdminRouter.get("/", asyncHandler(listAdmin));
donationCategoryAdminRouter.post("/", validateBody(donationCategoryCreateSchema), asyncHandler(create));
donationCategoryAdminRouter.put("/:id", validateBody(donationCategoryUpdateSchema), asyncHandler(update));
donationCategoryAdminRouter.delete("/:id", requireRole("superadmin"), asyncHandler(remove));
