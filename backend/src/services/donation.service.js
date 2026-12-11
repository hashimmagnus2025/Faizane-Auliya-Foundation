import crypto from "node:crypto";
import { Donation } from "../models/Donation.js";
import { ApiError } from "../utils/ApiError.js";

/** Deterministic from the Mongo ObjectId — no counter collection needed,
 * so there's no race condition between two donations computing the same
 * receipt number concurrently. */
export function generateReceiptNumber(id) {
  return `FAF-${id.toString().slice(-8).toUpperCase()}`;
}

/**
 * Atomically transitions a donation only from explicitly allowed states.
 * Captured payments are confirmed by a verified webhook, not the browser
 * callback; repeated events are safe to replay.
 */
async function transitionDonation({
  orderId,
  paymentId,
  status,
  source,
  eventId,
  note,
  allowedFrom,
  recordPaymentId = true,
  setFields = {},
}) {
  const filter = { razorpayOrderId: orderId, status: { $in: allowedFrom } };
  if (paymentId && recordPaymentId) {
    filter.$and = [
      {
        $or: [
          { razorpayPaymentId: { $exists: false } },
          { razorpayPaymentId: null },
          { razorpayPaymentId: paymentId },
        ],
      },
    ];
  }
  if (eventId) filter["statusHistory.eventId"] = { $ne: eventId };

  const historyEntry = {
    status,
    source,
    eventId: eventId ?? null,
    paymentId: paymentId ?? null,
    note: note ?? null,
    occurredAt: new Date(),
  };
  const update = {
    $set: { status, ...setFields },
    $push: { statusHistory: historyEntry },
  };
  if (paymentId && recordPaymentId) update.$set.razorpayPaymentId = paymentId;

  let updated;
  try {
    updated = await Donation.findOneAndUpdate(filter, update, { returnDocument: "after", runValidators: true });
  } catch (err) {
    if (err?.code === 11000) {
      throw new ApiError(409, "This Razorpay payment is already associated with another donation.");
    }
    throw err;
  }

  if (updated) return updated;
  const existing = await Donation.findOne({ razorpayOrderId: orderId });
  if (recordPaymentId && existing?.razorpayPaymentId && paymentId && existing.razorpayPaymentId !== paymentId) {
    throw new ApiError(409, "The payment ID does not match this donation order.");
  }
  return existing;
}

async function assertDonationAmountMatches({ orderId, amountInPaise, currency }) {
  const donation = await Donation.findOne({ razorpayOrderId: orderId });
  if (!donation) return null;
  if (
    !Number.isSafeInteger(amountInPaise) ||
    amountInPaise !== donation.amount * 100 ||
    currency !== "INR"
  ) {
    throw new ApiError(409, "The captured payment amount or currency does not match the donation order.");
  }
  return donation;
}

export async function markDonationPending({ orderId, paymentId, source = "checkout-verify", eventId }) {
  const donation = await transitionDonation({
    orderId,
    paymentId,
    status: "pending",
    source,
    eventId,
    note: source === "checkout-verify" ? "Checkout signature verified; awaiting gateway confirmation." : null,
    allowedFrom: ["created", "pending", "failed"],
    recordPaymentId: false,
    setFields: {
      failureReason: null,
      ...(source === "checkout-verify" ? { razorpaySignatureVerified: true } : {}),
    },
  });
  if (source === "checkout-verify" && donation?.status === "pending" && !donation.razorpaySignatureVerified) {
    await Donation.updateOne({ _id: donation._id, status: "pending" }, { $set: { razorpaySignatureVerified: true } });
    return Donation.findById(donation._id);
  }
  return donation;
}

export async function markDonationPaid({
  orderId,
  paymentId,
  amountInPaise,
  currency,
  eventId,
  source = "razorpay-webhook",
}) {
  if (!paymentId) throw new ApiError(400, "A verified payment ID is required.");
  if (amountInPaise !== undefined || currency !== undefined) {
    const donation = await assertDonationAmountMatches({ orderId, amountInPaise, currency });
    if (!donation) return null;
  }
  const donation = await transitionDonation({
    orderId,
    paymentId,
    status: "paid",
    source,
    eventId,
    allowedFrom: ["created", "pending", "failed"],
    setFields: { paidAt: new Date(), failureReason: null },
  });
  if (!donation) return null;

  if (donation.status === "paid" && !donation.receiptNumber) {
    const receiptNumber = generateReceiptNumber(donation._id);
    await Donation.updateOne(
      { _id: donation._id, status: "paid", $or: [{ receiptNumber: { $exists: false } }, { receiptNumber: null }] },
      { $set: { receiptNumber } },
    );
    return Donation.findById(donation._id);
  }
  return donation;
}

export async function markDonationFailed({ orderId, reason, paymentId, eventId }) {
  return transitionDonation({
    orderId,
    paymentId,
    status: "failed",
    source: "razorpay-webhook",
    eventId,
    note: reason ?? "Payment failed.",
    allowedFrom: ["created", "pending", "failed"],
    recordPaymentId: false,
    setFields: { failureReason: reason ?? "Payment failed." },
  });
}

export async function markDonationRefunded({ paymentId, refundId, amountInPaise, eventId }) {
  if (!paymentId || !refundId || !Number.isSafeInteger(amountInPaise) || amountInPaise < 1) {
    throw new ApiError(400, "A valid Razorpay payment ID, refund ID and amount are required.");
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const donation = await Donation.findOne({ razorpayPaymentId: paymentId });
    if (!donation) return null;
    if (donation.refundHistory.some((refund) => refund.refundId === refundId)) return donation;
    const refundedAmountInPaise = (donation.refundedAmountInPaise ?? 0) + amountInPaise;
    if (refundedAmountInPaise > donation.amount * 100) {
      throw new ApiError(409, "The refund total exceeds the donation amount.");
    }

    const status = refundedAmountInPaise === donation.amount * 100 ? "refunded" : "partially_refunded";
    const filter = {
      _id: donation._id,
      status: donation.status,
      "refundHistory.refundId": { $ne: refundId },
    };
    if (donation.refundedAmountInPaise) {
      filter.refundedAmountInPaise = donation.refundedAmountInPaise;
    } else {
      filter.$or = [
        { refundedAmountInPaise: 0 },
        { refundedAmountInPaise: { $exists: false } },
      ];
    }
    const refundEntry = { refundId, amountInPaise, eventId: eventId ?? null, occurredAt: new Date() };
    const historyEntry = {
      status,
      source: "razorpay-webhook",
      eventId: eventId ?? null,
      paymentId,
      note: `Refund ${refundId} recorded: ₹${(amountInPaise / 100).toFixed(2)}.`,
      occurredAt: new Date(),
    };

    try {
      const updated = await Donation.findOneAndUpdate(
        filter,
        {
          $set: { status, refundedAmountInPaise },
          $push: { refundHistory: refundEntry, statusHistory: historyEntry },
        },
        { returnDocument: "after", runValidators: true },
      );
      if (updated) return updated;
    } catch (err) {
      if (err?.code === 11000) throw new ApiError(409, "This Razorpay refund is already associated with another donation.");
      throw err;
    }
  }
  throw new ApiError(409, "The refund could not be applied due to a concurrent donation update.");
}

export async function getDonationByStatusToken(token) {
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  return Donation.findOne({ publicStatusTokenHash: tokenHash }).select(
    "status amount currency purpose receiptNumber paidAt failureReason donorName isAnonymous refundedAmountInPaise",
  );
}
