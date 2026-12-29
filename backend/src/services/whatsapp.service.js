import { env } from "../config/env.js";

/**
 * Sends a WhatsApp message with an attached receipt PDF via the gateway
 * configured in General Settings (Setting.whatsapp). Deliberately tolerant
 * of a misconfigured or unreachable gateway — a failed WhatsApp send must
 * never fail the donation flow that triggered it, since the payment is
 * already confirmed by the time this runs.
 *
 * The exact request shape (field names, auth style) varies between bulk
 * WhatsApp gateways. This defaults to a common pattern (apikey + mobile +
 * msg + media URL as query/body params) that most providers in this space,
 * including bestsms.co.in-style gateways, accept. Adjust `buildRequest`
 * below once the provider's exact API docs are available.
 */
function buildRequest({ apiUrl, apiKey, phone, message, mediaUrl }) {
  const url = new URL(apiUrl);
  url.searchParams.set("apikey", apiKey);
  url.searchParams.set("mobile", phone);
  url.searchParams.set("msg", message);
  if (mediaUrl) url.searchParams.set("pdf", mediaUrl);
  return { url: url.toString(), init: { method: "GET" } };
}

export function isWhatsAppConfigured(whatsappSettings) {
  return Boolean(whatsappSettings?.enabled && whatsappSettings?.apiUrl && whatsappSettings?.apiKey);
}

function normalizePhone(phone) {
  const digits = (phone || "").replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

/**
 * Fire-and-forget by design at the call site: this function itself still
 * resolves/rejects normally so callers can log failures, but a failure here
 * must never be allowed to affect the donation webhook's own success
 * response (see donation.webhook.controller.js).
 */
export async function sendDonationReceiptWhatsApp({ whatsappSettings, donation, receiptPdfFilename, companyName }) {
  if (!isWhatsAppConfigured(whatsappSettings)) return { sent: false, reason: "WhatsApp notifications are disabled." };

  const phone = normalizePhone(donation.donorPhone);
  if (!phone) return { sent: false, reason: "Donor has no usable phone number." };

  const backendOrigin = env.BACKEND_PUBLIC_URL || `http://localhost:${env.PORT}`;
  const mediaUrl = `${backendOrigin}/uploads/receipts/${receiptPdfFilename}`;

  const message = [
    `Thank you${donation.isAnonymous ? "" : `, ${donation.donorName}`}! 🤲`,
    `Your donation of ₹${donation.amount} to ${companyName} has been received.`,
    `Receipt No: ${donation.receiptNumber}`,
    `View your receipt: ${mediaUrl}`,
  ].join("\n");

  const { url, init } = buildRequest({
    apiUrl: whatsappSettings.apiUrl,
    apiKey: whatsappSettings.apiKey,
    phone,
    message,
    mediaUrl,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    const bodyText = await res.text().catch(() => "");
    if (!res.ok) {
      return { sent: false, reason: `Gateway responded with ${res.status}.`, bodyText };
    }
    return { sent: true, bodyText };
  } catch (err) {
    return { sent: false, reason: err.message };
  } finally {
    clearTimeout(timer);
  }
}
