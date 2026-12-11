import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { handleRazorpayWebhook } from "../controllers/donation.webhook.controller.js";

export const donationWebhookRouter = Router();

// No auth/rate-limit middleware here deliberately — Razorpay calls this
// directly (not through the Next.js BFF) and authenticates via the
// signature check inside the controller, not a session/JWT. This router is
// mounted in app.js on raw-body parsing, before express.json().
donationWebhookRouter.post("/razorpay", asyncHandler(handleRazorpayWebhook));
