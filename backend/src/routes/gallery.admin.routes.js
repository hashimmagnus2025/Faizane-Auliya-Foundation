import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { galleryCreateSchema, galleryUpdateSchema, reorderSchema } from "../validators/content.validators.js";
import { listAdmin, create, createBulk, update, remove, reorder } from "../controllers/gallery.admin.controller.js";

export const galleryAdminRouter = Router();
galleryAdminRouter.use(requireAuth);

galleryAdminRouter.get("/", asyncHandler(listAdmin));
galleryAdminRouter.post("/", validateBody(galleryCreateSchema), asyncHandler(create));
galleryAdminRouter.post("/bulk", asyncHandler(createBulk));
galleryAdminRouter.patch("/reorder", validateBody(reorderSchema), asyncHandler(reorder));
galleryAdminRouter.put("/:id", validateBody(galleryUpdateSchema), asyncHandler(update));
galleryAdminRouter.delete("/:id", requireRole("superadmin"), asyncHandler(remove));
