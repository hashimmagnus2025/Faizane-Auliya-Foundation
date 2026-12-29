import path from "node:path";
import fs from "node:fs";
import PDFDocument from "pdfkit";
import { Setting } from "../models/Setting.js";
import { UPLOADS_ROOT } from "../config/uploadPaths.js";

const DEFAULT_LOGO_PATH = path.join(
  UPLOADS_ROOT,
  "..",
  "..",
  "frontend",
  "public",
  "media",
  "faizane-auliya-foundation-logo.jpeg",
);

const COLORS = {
  green900: "#081E19",
  green800: "#0D2E26",
  green700: "#123D32",
  green500: "#1F5546",
  green50: "#EAF1EE",
  gold600: "#A67F3F",
  gold500: "#C39A55",
  gold300: "#DFC38C",
  gold100: "#F3E7CF",
  gold50: "#FBF6EC",
  ivory: "#F8F6EF",
  charcoal: "#222C29",
  neutral500: "#6E6A60",
};

/** Resolves the logo bytes to embed: the admin-uploaded General Settings
 * logo if one exists on disk, otherwise the foundation's shipped artwork —
 * matching the same fallback the public site uses for the header/footer. */
function resolveLogoPath(generalLogo) {
  if (generalLogo?.url) {
    const filename = path.basename(generalLogo.url);
    const candidate = path.join(UPLOADS_ROOT, "settings", filename);
    if (fs.existsSync(candidate)) return candidate;
  }
  return fs.existsSync(DEFAULT_LOGO_PATH) ? DEFAULT_LOGO_PATH : null;
}

function formatDate(date) {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
}

function maskPhone(phone) {
  if (!phone || phone.length < 4) return phone ?? "—";
  return `${phone.slice(0, 2)}${"•".repeat(Math.max(phone.length - 4, 3))}${phone.slice(-2)}`;
}

/**
 * Renders the "Architectural ledger" donation receipt (landscape, dual
 * crest, two-tone split body) as a PDF buffer. Pure function of its inputs
 * — the caller is responsible for loading the donation and general settings
 * first, so this stays easy to preview/test without a live database.
 */
export async function renderDonationReceiptPdf(donation, generalSettings) {
  const companyName = generalSettings?.companyName || "Faizane Auliya Foundation";
  const logoPath = resolveLogoPath(generalSettings?.logo);

  const doc = new PDFDocument({ size: [560, 320], margin: 0 });
  const chunks = [];
  doc.on("data", (chunk) => chunks.push(chunk));
  const done = new Promise((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));

  const W = 560;
  const bandH = 64;
  const stripH = 28;

  // Top band
  doc.rect(0, 0, W, bandH).fill(COLORS.green900);
  doc.rect(0, bandH - 4, W, 4).fill(COLORS.gold500);

  doc.fillColor(COLORS.ivory).font("Helvetica-Bold").fontSize(10.5);
  doc.text(companyName, 26, 15, { width: 160, lineGap: 1 });
  doc.font("Helvetica").fontSize(7.5).fillColor(COLORS.gold300);
  doc.text("Bharat Nagar, Nashik", 26, 44, { width: 160 });

  doc.font("Helvetica-Bold").fontSize(13).fillColor(COLORS.ivory);
  doc.text("Donation Receipt", W - 186, 16, { width: 160, align: "right" });
  doc.font("Helvetica").fontSize(7.5).fillColor(COLORS.gold300);
  doc.text(donation.receiptNumber || "—", W - 186, 34, { width: 160, align: "right" });

  const sealCx = W / 2;
  const sealR = 27;
  doc.circle(sealCx, bandH / 2, sealR).fill(COLORS.ivory);
  doc.circle(sealCx, bandH / 2, sealR).lineWidth(2.5).stroke(COLORS.gold500);
  if (logoPath) {
    try {
      doc.image(logoPath, sealCx - 19, bandH / 2 - 19, { fit: [38, 38], align: "center", valign: "center" });
    } catch {
      // Corrupt/unreadable logo file — the receipt still renders correctly without it.
    }
  }

  // Document strip
  doc.rect(0, bandH, W, stripH).fill(COLORS.gold50);
  doc.font("Helvetica-Bold").fontSize(8).fillColor(COLORS.green700);
  const stripY = bandH + 9;
  doc.text(`Receipt: ${donation.receiptNumber || "—"}`, 26, stripY);
  doc.text("Reg: F-0020260(NSK)", 220, stripY, { width: 160, align: "center" });
  doc.text(`Date: ${formatDate(donation.paidAt || donation.createdAt)}`, W - 186, stripY, { width: 160, align: "right" });

  // Two-tone ledger body
  const bodyY = bandH + stripH;
  const bodyH = 320 - bodyY;
  const leftW = 324;
  doc.rect(0, bodyY, leftW, bodyH).fill(COLORS.ivory);
  doc.rect(leftW, bodyY, W - leftW, bodyH).fill(COLORS.gold50);

  // Left: amount + status + note
  const lx = 26;
  doc.font("Helvetica").fontSize(7.5).fillColor(COLORS.neutral500);
  doc.text("AMOUNT RECEIVED", lx, bodyY + 18, { characterSpacing: 0.6 });
  doc.font("Helvetica-Bold").fontSize(30).fillColor(COLORS.green900);
  doc.text(`Rs. ${Number(donation.amount).toLocaleString("en-IN")}.00`, lx, bodyY + 30);

  const pillY = bodyY + 74;
  doc.roundedRect(lx, pillY, 118, 18, 9).fill(COLORS.green50);
  doc.font("Helvetica-Bold").fontSize(7.5).fillColor(COLORS.green700);
  doc.text("PAYMENT CONFIRMED", lx + 10, pillY + 6, { characterSpacing: 0.4 });

  doc.font("Helvetica-Oblique").fontSize(8.5).fillColor(COLORS.neutral500);
  doc.text(
    "Thank you for your generosity — funds go directly to education, healthcare and welfare support across Nashik.",
    lx,
    pillY + 32,
    { width: leftW - 2 * lx, lineGap: 2 },
  );

  // Right: field ledger
  const rx = leftW + 24;
  const fields = [
    ["Donor", donation.isAnonymous ? "Anonymous" : donation.donorName],
    ["Phone", maskPhone(donation.donorPhone)],
    ["Category", donation.category || "General Donation"],
    ["Mode", "Razorpay (UPI)"],
  ];
  let fy = bodyY + 16;
  doc.font("Helvetica").fontSize(7).fillColor(COLORS.neutral500);
  for (const [k, v] of fields) {
    doc.font("Helvetica").fontSize(7).fillColor(COLORS.neutral500);
    doc.text(k.toUpperCase(), rx, fy, { characterSpacing: 0.4 });
    doc.font("Helvetica-Bold").fontSize(10.5).fillColor(COLORS.charcoal);
    doc.text(v, rx, fy + 10, { width: W - rx - 24 });
    doc
      .moveTo(rx, fy + 28)
      .lineTo(W - 24, fy + 28)
      .dash(1, { space: 2 })
      .strokeColor("#A9A396")
      .lineWidth(0.5)
      .stroke();
    doc.undash();
    fy += 36;
  }
  doc.font("Helvetica").fontSize(7).fillColor(COLORS.gold600);
  doc.text("Reg. F-0020260(NSK)", rx, bodyY + bodyH - 20, { width: W - rx - 24, align: "center" });

  doc.end();
  return done;
}
