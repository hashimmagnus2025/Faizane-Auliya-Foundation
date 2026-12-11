import { Router } from "express";
import { validateBody } from "../middleware/validate.js";
import { donationRateLimiter } from "../middleware/rateLimiter.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { donationOrderSchema, donationVerifySchema, donationStatusSchema } from "../validators/donation.validators.js";
import {
  listTiers,
  listCategories,
  createOrder,
  verifyPayment,
  getStatus,
} from "../controllers/donation.public.controller.js";

export const donationPublicRouter = Router();

donationPublicRouter.get("/tiers", asyncHandler(listTiers));
donationPublicRouter.get("/categories", asyncHandler(listCategories));
donationPublicRouter.post("/status", donationRateLimiter, validateBody(donationStatusSchema), asyncHandler(getStatus));
donationPublicRouter.post(
  "/order",
  donationRateLimiter,
  validateBody(donationOrderSchema),
  asyncHandler(createOrder),
);
donationPublicRouter.post(
  "/verify",
  donationRateLimiter,
  validateBody(donationVerifySchema),
  asyncHandler(verifyPayment),
);
