import { Router } from "express";
import { z } from "zod";
import { login, logout, me } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { loginRateLimiter } from "../middleware/rateLimiter.js";

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().min(1, "Email is required.").email("Invalid email address."),
  // Deliberately no .min() message that hints at policy — just "required".
  password: z.string().min(1, "Password is required."),
});

authRouter.post("/login", loginRateLimiter, validateBody(loginSchema), login);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, me);
