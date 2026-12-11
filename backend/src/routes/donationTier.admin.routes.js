import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { donationTierCreateSchema, donationTierUpdateSchema } from "../validators/donation.validators.js";
import { listAdmin, create, update, remove } from "../controllers/donationTier.admin.controller.js";

export const donationTierAdminRouter = Router();
donationTierAdminRouter.use(requireAuth);

donationTierAdminRouter.get("/", asyncHandler(listAdmin));
donationTierAdminRouter.post("/", validateBody(donationTierCreateSchema), asyncHandler(create));
donationTierAdminRouter.put("/:id", validateBody(donationTierUpdateSchema), asyncHandler(update));
donationTierAdminRouter.delete("/:id", requireRole("superadmin"), asyncHandler(remove));
