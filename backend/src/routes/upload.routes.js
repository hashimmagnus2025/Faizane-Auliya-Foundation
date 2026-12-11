import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { uploadImage } from "../middleware/upload.js";
import { uploadModuleImage, deleteModuleImage } from "../controllers/upload.controller.js";

export const uploadRouter = Router();

uploadRouter.post("/:module", requireAuth, uploadImage, uploadModuleImage);
uploadRouter.delete("/:module/:filename", requireAuth, deleteModuleImage);
