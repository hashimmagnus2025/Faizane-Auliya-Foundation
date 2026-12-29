import { Router } from "express";
import { validateBody } from "../middleware/validate.js";
import { donationRateLimiter } from "../middleware/rateLimiter.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { donationPledgeSchema } from "../validators/donation.validators.js";
import { listCategories, createPledge } from "../controllers/donation.public.controller.js";

export const donationPublicRouter = Router();

donationPublicRouter.get("/categories", asyncHandler(listCategories));
donationPublicRouter.post(
  "/pledge",
  donationRateLimiter,
  validateBody(donationPledgeSchema),
  asyncHandler(createPledge),
);
