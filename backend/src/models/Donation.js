import mongoose from "mongoose";

const { Schema } = mongoose;
const refundHistorySchema = new Schema(
  {
    refundId: { type: String, required: true },
    amountInPaise: { type: Number, required: true, min: 1 },
    eventId: { type: String, default: null },
    occurredAt: { type: Date, default: Date.now },
  },
  { _id: false },
);
const statusHistorySchema = new Schema(
  {
    status: {
      type: String,
      enum: ["created", "pending", "paid", "failed", "partially_refunded", "refunded", "pledged"],
      required: true,
    },
    source: { type: String, enum: ["system", "checkout-verify", "razorpay-webhook", "public-form"], required: true },
    eventId: { type: String, default: null },
    paymentId: { type: String, default: null },
    note: { type: String, default: null },
    occurredAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

/**
 * One document per donation attempt, created at order-creation time
 * (status "created") and advanced only by backend-verified events —
 * never by anything the browser reports directly. `razorpayOrderId` is
 * unique so an order can only ever back one donation record, and
 * `razorpayPaymentId` is unique+sparse so the same captured payment can
 * never be attributed to two donations (duplicate-transaction protection).
 */
const donationSchema = new Schema(
  {
    donorName: { type: String, required: true, trim: true },
    donorEmail: { type: String, required: true, lowercase: true, trim: true },
    donorPhone: { type: String, required: true, trim: true },
    panNumber: { type: String, uppercase: true, trim: true, select: false },
    isAnonymous: { type: Boolean, default: false },
    amount: { type: Number, required: true, min: 1 }, // rupees
    currency: { type: String, default: "INR" },
    category: { type: String, default: null, trim: true },
    purpose: { type: String, default: null },
    status: {
      type: String,
      enum: ["created", "pending", "paid", "failed", "partially_refunded", "refunded", "pledged"],
      default: "created",
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
    refundHistory: { type: [refundHistorySchema], default: [] },
    refundedAmountInPaise: { type: Number, default: 0, min: 0 },
    // Not required/unique at the schema level: "pledged" donations (submitted
    // via the public form, no payment gateway involved) never get one. The
    // sparse unique index below still enforces uniqueness for records that do.
    razorpayOrderId: { type: String },
    // No `default: null` on these two: a sparse unique index treats an
    // explicit `null` as a real (duplicate-colliding) value, not a missing
    // one. Leaving the field genuinely unset is what makes the sparse index
    // correctly ignore donations that haven't reached that state yet.
    razorpayPaymentId: { type: String },
    razorpaySignatureVerified: { type: Boolean, default: false },
    publicStatusTokenHash: { type: String, select: false },
    receiptNumber: { type: String },
    failureReason: { type: String, default: null },
    adminNote: { type: String, default: null },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true },
);

donationSchema.index({ razorpayOrderId: 1 }, { unique: true, sparse: true });
donationSchema.index({ razorpayPaymentId: 1 }, { unique: true, sparse: true });
donationSchema.index({ receiptNumber: 1 }, { unique: true, sparse: true });
donationSchema.index({ publicStatusTokenHash: 1 }, { unique: true, sparse: true });
donationSchema.index({ "refundHistory.refundId": 1 }, { unique: true, sparse: true });
donationSchema.index({ status: 1, createdAt: -1 });
donationSchema.index({ donorEmail: 1 });

export const Donation = mongoose.model("Donation", donationSchema);
