import crypto from "node:crypto";
import Razorpay from "razorpay";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

let client = null;

export function isRazorpayConfigured() {
  return Boolean(env.RAZORPAY_KEY_ID.startsWith("rzp_test_") && env.RAZORPAY_KEY_SECRET);
}

function getClient() {
  if (!isRazorpayConfigured()) return null;
  if (!client) {
    client = new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET });
  }
  return client;
}

/** Constant-time comparison of two equal-format hex digests. Mismatched
 * lengths (e.g. a malformed/attacker-supplied signature) fail closed via
 * the catch, rather than ever falling back to a non-constant-time compare. */
function timingSafeHexEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !/^[a-f0-9]{64}$/i.test(a) || !/^[a-f0-9]{64}$/i.test(b)) {
    return false;
  }
  try {
    const bufA = Buffer.from(a, "hex");
    const bufB = Buffer.from(b, "hex");
    if (bufA.length !== bufB.length || bufA.length === 0) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

/** Creates a Razorpay order for `amountInPaise`. Throws a 503 ApiError if
 * Razorpay isn't configured, so callers don't need to special-case "not
 * configured" vs. "Razorpay API failure" differently in most cases. */
export async function createRazorpayOrder({ amountInPaise, receipt, notes }) {
  const rp = getClient();
  if (!rp) throw new ApiError(503, "Payment gateway is not configured.");
  return rp.orders.create({ amount: amountInPaise, currency: "INR", receipt, notes });
}

/** Verifies a Checkout success callback's signature per Razorpay's
 * documented scheme: HMAC-SHA256(order_id + "|" + payment_id, key_secret).
 * `secret` defaults to the configured key but is overridable so the pure
 * cryptographic logic can be unit-tested independent of env configuration. */
export function verifyPaymentSignature({ orderId, paymentId, signature, secret = env.RAZORPAY_KEY_SECRET }) {
  if (!secret || !orderId || !paymentId || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  return timingSafeHexEqual(expected, signature);
}

/** Verifies a webhook delivery's `X-Razorpay-Signature` header against the
 * exact raw request body bytes (Buffer) using the separate webhook secret. */
export function verifyWebhookSignature(rawBody, signature, secret = env.RAZORPAY_WEBHOOK_SECRET) {
  if (!secret || !signature || !Buffer.isBuffer(rawBody)) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return timingSafeHexEqual(expected, signature);
}
