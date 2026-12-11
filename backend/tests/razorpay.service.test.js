import { test, describe } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "j".repeat(32);
process.env.MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/x";

const { verifyPaymentSignature, verifyWebhookSignature } = await import("../src/services/razorpay.service.js");

describe("razorpay.service — payment/webhook signature verification", () => {
  test("verifyPaymentSignature accepts a correctly computed signature", () => {
    const secret = "test_key_secret";
    const orderId = "order_abc123";
    const paymentId = "pay_xyz789";
    const signature = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");

    assert.equal(verifyPaymentSignature({ orderId, paymentId, signature, secret }), true);
  });

  test("verifyPaymentSignature rejects a tampered amount/order combination (wrong signature)", () => {
    const secret = "test_key_secret";
    const signature = crypto.createHmac("sha256", secret).update("order_abc123|pay_xyz789").digest("hex");

    // Attacker reuses a valid-looking signature against a different order id.
    assert.equal(
      verifyPaymentSignature({ orderId: "order_other", paymentId: "pay_xyz789", signature, secret }),
      false,
    );
  });

  test("verifyPaymentSignature rejects when no secret is configured", () => {
    const signature = crypto.createHmac("sha256", "anything").update("order|pay").digest("hex");
    assert.equal(
      verifyPaymentSignature({ orderId: "order", paymentId: "pay", signature, secret: "" }),
      false,
    );
  });

  test("verifyPaymentSignature never throws on a malformed/short signature", () => {
    assert.doesNotThrow(() => {
      verifyPaymentSignature({ orderId: "o", paymentId: "p", signature: "not-hex!!", secret: "s" });
    });
    assert.equal(
      verifyPaymentSignature({ orderId: "o", paymentId: "p", signature: "not-hex!!", secret: "s" }),
      false,
    );
  });

  test("verifyWebhookSignature accepts a signature computed over the exact raw body bytes", () => {
    const secret = "webhook_secret";
    const rawBody = Buffer.from(JSON.stringify({ event: "payment.captured" }));
    const signature = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

    assert.equal(verifyWebhookSignature(rawBody, signature, secret), true);
  });

  test("verifyWebhookSignature rejects a body that doesn't match the signed bytes (tampered payload)", () => {
    const secret = "webhook_secret";
    const signedBody = Buffer.from(JSON.stringify({ event: "payment.captured" }));
    const signature = crypto.createHmac("sha256", secret).update(signedBody).digest("hex");

    const tamperedBody = Buffer.from(JSON.stringify({ event: "payment.captured", amount: 999999 }));
    assert.equal(verifyWebhookSignature(tamperedBody, signature, secret), false);
  });

  test("verifyWebhookSignature rejects a non-Buffer body", () => {
    assert.equal(verifyWebhookSignature("{}", "abc", "secret"), false);
  });
});
