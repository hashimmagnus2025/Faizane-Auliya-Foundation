import rateLimit from "express-rate-limit";

/**
 * General-purpose limiter applied to the whole API. Authentication,
 * donation and contact routes layer stricter endpoint-specific limits.
 */
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many requests. Please try again later.",
    },
  },
});

/**
 * Stricter limiter for the login endpoint specifically — 10 attempts per
 * 15 minutes per IP, per the brief's "login rate limiting" requirement.
 * Counts failed AND successful attempts equally (skipSuccessfulRequests
 * stays false) so a compromised-password-guessing script can't just log in
 * once correctly to reset its own budget.
 */
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many login attempts. Please try again later.",
    },
  },
});

/** Strict limiter for donation order-creation/verification — these hit a
 * paid third-party API (Razorpay) and create database rows, so they need a
 * tighter budget than general GET traffic. 20 attempts per 15 minutes per
 * IP is generous for a genuine donor (who needs at most a couple of tries)
 * while bounding scripted abuse. */
export const donationRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many donation attempts. Please try again later.",
    },
  },
});

/** Public contact-form submissions — generous enough for a genuine visitor
 * retrying a validation error, tight enough to blunt scripted spam. */
export const contactFormRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many messages sent. Please try again later.",
    },
  },
});
