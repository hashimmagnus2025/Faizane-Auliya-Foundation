import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { ApiError } from "../utils/ApiError.js";
import { WebhookEvent } from "../models/WebhookEvent.js";
import { Setting } from "../models/Setting.js";
import { verifyWebhookSignature } from "../services/razorpay.service.js";
import { moduleDir } from "../config/uploadPaths.js";
import { renderDonationReceiptPdf } from "../services/receipt.service.js";
import { sendDonationReceiptWhatsApp } from "../services/whatsapp.service.js";
import {
  markDonationPaid,
  markDonationPending,
  markDonationFailed,
  markDonationRefunded,
} from "../services/donation.service.js";

/**
 * Generates the receipt PDF and, if General Settings has WhatsApp
 * notifications enabled, sends it to the donor. Deliberately swallows its
 * own errors — the webhook's job is to record that the payment is paid;
 * a receipt/notification failure must never turn that into a failed
 * response, which would make Razorpay retry a webhook that already
 * succeeded.
 */
async function deliverDonationReceipt(donation) {
  try {
    const setting = await Setting.findOne({ key: "global" });
    const pdfBuffer = await renderDonationReceiptPdf(donation, setting?.general);

    const receiptsDir = moduleDir("receipts");
    await fs.mkdir(receiptsDir, { recursive: true });
    const filename = `${donation.receiptNumber}.pdf`;
    await fs.writeFile(path.join(receiptsDir, filename), pdfBuffer);

    if (setting?.whatsapp?.enabled) {
      const result = await sendDonationReceiptWhatsApp({
        whatsappSettings: setting.whatsapp,
        donation,
        receiptPdfFilename: filename,
        companyName: setting.general?.companyName || "Faizane Auliya Foundation",
      });
      if (!result.sent) {
        console.error(`WhatsApp receipt not sent for donation ${donation._id}: ${result.reason}`);
      }
    }
  } catch (err) {
    console.error(`Failed to generate/send receipt for donation ${donation._id}:`, err.message);
  }
}

/**
 * Razorpay webhook receiver. Mounted in app.js with `express.raw()` so
 * `req.body` is the exact raw Buffer the signature was computed over —
 * re-serializing a parsed JSON object would not reproduce the same bytes
 * and would make every signature check fail.
 *
 * Never trusts the payload until the signature (computed with a secret
 * Razorpay never sends to the browser) checks out, and never processes the
 * same delivery twice: Razorpay's event ID is used when available, with a
 * raw-body hash fallback. WebhookEvent tracks processing state behind a
 * unique index so duplicate deliveries are not applied twice.
 */
export async function handleRazorpayWebhook(req, res) {
  const signature = req.headers["x-razorpay-signature"];
  const rawBody = req.body;

  if (!Buffer.isBuffer(rawBody) || !verifyWebhookSignature(rawBody, signature)) {
    throw new ApiError(400, "Invalid webhook signature.");
  }

  const headerEventId = req.headers["x-razorpay-event-id"];
  const eventId =
    typeof headerEventId === "string" && headerEventId.length > 0 && headerEventId.length <= 255
      ? headerEventId
      : crypto.createHash("sha256").update(rawBody).digest("hex");

  let payload;
  try {
    payload = JSON.parse(rawBody.toString("utf8"));
  } catch {
    throw new ApiError(400, "Malformed webhook payload.");
  }

  try {
    await WebhookEvent.create({ provider: "razorpay", eventId, eventType: payload.event ?? null });
  } catch (err) {
    if (err?.code === 11000) {
      let existing = await WebhookEvent.findOne({ provider: "razorpay", eventId });
      if (existing?.status === "processed") {
        res.status(200).json({ success: true, message: "Already processed." });
        return;
      }
      const stale = existing?.updatedAt && Date.now() - existing.updatedAt.getTime() > 2 * 60 * 1000;
      if (stale) {
        existing = await WebhookEvent.findOneAndUpdate(
          { provider: "razorpay", eventId, status: "processing", updatedAt: existing.updatedAt },
          { $set: { updatedAt: new Date() } },
          { returnDocument: "after" },
        );
        if (!existing) {
          res.status(503).json({
            success: false,
            error: { code: "WEBHOOK_PROCESSING", message: "This event is still being processed; retry later." },
          });
          return;
        }
      } else {
        res.status(503).json({
          success: false,
          error: { code: "WEBHOOK_PROCESSING", message: "This event is still being processed; retry later." },
        });
        return;
      }
    } else {
      throw err;
    }
  }

  const eventType = payload.event;
  const paymentEntity = payload.payload?.payment?.entity;
  const refundEntity = payload.payload?.refund?.entity;
  const orderId = paymentEntity?.order_id ?? payload.payload?.order?.entity?.id;
  const paymentId = paymentEntity?.id ?? refundEntity?.payment_id;

  try {
    let donation = null;
    if (eventType === "payment.authorized" && orderId) {
      donation = await markDonationPending({ orderId, paymentId, source: "razorpay-webhook", eventId });
    } else if (
      (eventType === "payment.captured" || eventType === "order.paid") &&
      orderId &&
      paymentId &&
      Number.isSafeInteger(paymentEntity?.amount)
    ) {
      donation = await markDonationPaid({
        orderId,
        paymentId,
        amountInPaise: paymentEntity.amount,
        currency: paymentEntity.currency,
        eventId,
      });
      if (donation?.status === "paid" && donation.receiptNumber) {
        await deliverDonationReceipt(donation);
      }
    } else if (eventType === "payment.failed" && orderId) {
      donation = await markDonationFailed({
        orderId,
        paymentId,
        eventId,
        reason: paymentEntity?.error_description || "Payment failed.",
      });
    } else if (
      (eventType === "refund.processed" || eventType === "payment.refunded") &&
      paymentId &&
      refundEntity?.id &&
      Number.isSafeInteger(refundEntity.amount)
    ) {
      donation = await markDonationRefunded({
        paymentId,
        refundId: refundEntity.id,
        amountInPaise: refundEntity.amount,
        eventId,
      });
    } else if (eventType === "payment.captured" || eventType === "order.paid") {
      console.error(`Razorpay capture event ${eventId} did not contain a valid order and payment ID.`);
    }

    if (
      ["payment.authorized", "payment.captured", "order.paid", "payment.failed", "refund.processed", "payment.refunded"].includes(eventType) &&
      !donation
    ) {
      console.error(`Razorpay event ${eventId} could not be matched to a donation record.`);
    }

    const processedEvent = await WebhookEvent.updateOne(
      { provider: "razorpay", eventId, status: "processing" },
      { $set: { status: "processed", processedAt: new Date() } },
    );
    if (processedEvent.matchedCount !== 1) {
      throw new Error(`Webhook event ${eventId} could not be marked as processed.`);
    }
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 409) {
      console.error(`Razorpay event ${eventId} conflicted with an existing donation transaction: ${err.message}`);
      const processedEvent = await WebhookEvent.updateOne(
        { provider: "razorpay", eventId, status: "processing" },
        { $set: { status: "processed", processedAt: new Date() } },
      );
      if (processedEvent.matchedCount !== 1) {
        throw new Error(`Conflicted webhook event ${eventId} could not be marked as processed.`);
      }
      res.status(200).json({ success: true, message: "Event recorded for reconciliation." });
      return;
    }
    try {
      await WebhookEvent.deleteOne({ provider: "razorpay", eventId, status: "processing" });
    } catch (cleanupError) {
      console.error(`Failed to release webhook event ${eventId} for retry:`, cleanupError.message);
    }
    throw err;
  }

  res.status(200).json({ success: true });
}
