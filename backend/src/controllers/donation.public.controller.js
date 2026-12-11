import crypto from "node:crypto";
import { Donation } from "../models/Donation.js";
import { DonationCategory } from "../models/DonationCategory.js";
import { DonationTier } from "../models/DonationTier.js";
import { ApiError } from "../utils/ApiError.js";
import { createRazorpayOrder, verifyPaymentSignature } from "../services/razorpay.service.js";
import { getDonationByStatusToken, markDonationPending } from "../services/donation.service.js";
import { env } from "../config/env.js";

export async function listTiers(req, res) {
  const tiers = await DonationTier.find({ published: true }).sort({ order: 1 });
  res.status(200).json({ success: true, data: tiers });
}

export async function listCategories(req, res) {
  const categories = await DonationCategory.find({}).sort({ name: 1 });
  res.status(200).json({ success: true, data: categories });
}

/**
 * Creates a Razorpay order and a matching "created" Donation record. The
 * amount is taken ONLY from this validated request body (never trusted from
 * a later client callback) and is exactly what gets charged — nothing the
 * browser sends later can change it.
 */
export async function createOrder(req, res) {
  const { donorName, donorEmail, donorPhone, amount, categoryId, panNumber, purpose, isAnonymous } = req.body;
  const category = await DonationCategory.findById(categoryId).select("name");
  if (!category) throw new ApiError(400, "Select an existing donation category.");

  const amountInPaise = amount * 100;
  const statusToken = crypto.randomBytes(32).toString("hex");
  const order = await createRazorpayOrder({
    amountInPaise,
    receipt: `faf_${crypto.randomUUID()}`,
    notes: { donorEmail, donorName, category: category.name },
  });

  const donation = await Donation.create({
    donorName,
    donorEmail,
    donorPhone,
    ...(panNumber ? { panNumber } : {}),
    amount,
    category: category.name,
    purpose: purpose || null,
    isAnonymous: Boolean(isAnonymous),
    razorpayOrderId: order.id,
    status: "created",
    publicStatusTokenHash: crypto.createHash("sha256").update(statusToken).digest("hex"),
    statusHistory: [{ status: "created", source: "system" }],
  });

  res.status(201).json({
    success: true,
    data: {
      donationId: donation._id,
      orderId: order.id,
      amount: amountInPaise,
      currency: "INR",
      keyId: env.RAZORPAY_KEY_ID,
      statusToken,
    },
  });
}

/**
 * The checkout callback is independently signature-verified, but only
 * moves the donation to pending. A signed browser callback is not the
 * authoritative payment-capture event; the verified webhook marks it paid.
 */
export async function verifyPayment(req, res) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const valid = verifyPaymentSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!valid) {
    throw new ApiError(400, "Payment verification failed.");
  }

  const donation = await markDonationPending({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
  });
  if (!donation) throw new ApiError(404, "Donation not found.");

  res.status(200).json({
    success: true,
    message: donation.status === "paid" ? "Payment confirmed." : "Checkout verified; awaiting payment confirmation.",
    data: { receiptNumber: donation.receiptNumber, status: donation.status },
  });
}

export async function getStatus(req, res) {
  const donation = await getDonationByStatusToken(req.body.statusToken);
  if (!donation) throw new ApiError(404, "Donation status not found.");
  res.status(200).json({
    success: true,
    data: {
      status: donation.status,
      amount: donation.amount,
      currency: donation.currency,
      purpose: donation.purpose,
      receiptNumber: donation.receiptNumber,
      paidAt: donation.paidAt,
      refundedAmountInPaise: donation.refundedAmountInPaise,
      failureReason: donation.failureReason,
      donorName: donation.isAnonymous ? "Anonymous Donor" : donation.donorName,
    },
  });
}
