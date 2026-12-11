import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { contactFormRateLimiter } from "../middleware/rateLimiter.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { contactSubmissionCreateSchema, contactSubmissionStatusSchema } from "../validators/contact.validators.js";
import { create, listAdmin, updateStatus, remove } from "../controllers/contactSubmission.controller.js";

const publicRouter = Router();
publicRouter.post("/", contactFormRateLimiter, validateBody(contactSubmissionCreateSchema), asyncHandler(create));

const adminRouter = Router();
adminRouter.use(requireAuth);
adminRouter.get("/", asyncHandler(listAdmin));
adminRouter.patch("/:id/status", validateBody(contactSubmissionStatusSchema), asyncHandler(updateStatus));
adminRouter.delete("/:id", requireRole("superadmin"), asyncHandler(remove));

export const contactSubmissionRouter = { publicRouter, adminRouter };
