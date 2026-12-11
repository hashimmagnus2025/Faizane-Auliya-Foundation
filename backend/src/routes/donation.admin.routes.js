import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { donationAdminNoteSchema } from "../validators/donation.validators.js";
import { list, getOne, updateNote, exportCsv, getReceipt } from "../controllers/donation.admin.controller.js";

export const donationAdminRouter = Router();
donationAdminRouter.use(requireAuth);

donationAdminRouter.get("/", asyncHandler(list));
// CSV export is a bulk-PII extraction of donor contact details — reserved
// for superadmin, same policy as DELETE on other admin resources.
donationAdminRouter.get("/export", requireRole("superadmin"), asyncHandler(exportCsv));
donationAdminRouter.get("/:id", asyncHandler(getOne));
donationAdminRouter.get("/:id/receipt", asyncHandler(getReceipt));
donationAdminRouter.patch("/:id/note", validateBody(donationAdminNoteSchema), asyncHandler(updateNote));
