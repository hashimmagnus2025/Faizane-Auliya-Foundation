import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Idempotency ledger for inbound webhooks. The provider event ID is used
 * when supplied; the raw-body hash is the fallback deduplication key.
 */
const webhookEventSchema = new Schema(
  {
    provider: { type: String, required: true },
    eventId: { type: String, required: true },
    eventType: { type: String, default: null },
    status: { type: String, enum: ["processing", "processed"], default: "processing" },
    processedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

webhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });

export const WebhookEvent = mongoose.model("WebhookEvent", webhookEventSchema);
