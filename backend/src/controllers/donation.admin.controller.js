import { Donation } from "../models/Donation.js";
import { ApiError } from "../utils/ApiError.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildQuery({ status, from, to, search }) {
  const query = {};
  for (const [name, value] of Object.entries({ status, from, to, search })) {
    if (value !== undefined && typeof value !== "string") {
      throw new ApiError(400, `The ${name} filter must be a single string value.`);
    }
  }
  if (status) {
    if (!["created", "pending", "paid", "failed", "partially_refunded", "refunded", "pledged"].includes(status)) {
      throw new ApiError(400, "Invalid donation status filter.");
    }
    query.status = status;
  }
  const parseBoundary = (value, endOfDay) => {
    if (!value) return null;
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) throw new ApiError(400, "Invalid donation date filter.");
    if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) parsed.setUTCHours(23, 59, 59, 999);
    return parsed;
  };
  const start = parseBoundary(from, false);
  const end = parseBoundary(to, true);
  if (start && end && start > end) throw new ApiError(400, "The start date must be before the end date.");
  if (from || to) {
    query.createdAt = {};
    if (start) query.createdAt.$gte = start;
    if (end) query.createdAt.$lte = end;
  }
  if (search) {
    if (search.length > 200) throw new ApiError(400, "Search text must be 200 characters or fewer.");
    const re = new RegExp(escapeRegex(search), "i");
    query.$or = [
      { donorName: re },
      { donorEmail: re },
      { donorPhone: re },
      { razorpayOrderId: re },
      { razorpayPaymentId: re },
      { "statusHistory.paymentId": re },
      { receiptNumber: re },
    ];
  }
  return query;
}

export async function list(req, res) {
  const { status, from, to, search, page = "1", limit = "20" } = req.query;
  if (typeof page !== "string" || typeof limit !== "string") {
    throw new ApiError(400, "Pagination values must be single strings.");
  }
  const query = buildQuery({ status, from, to, search });

  if (!/^\d+$/.test(page) || !/^\d+$/.test(limit)) throw new ApiError(400, "Invalid pagination values.");
  const pageNum = Number(page);
  const limitNum = Number(limit);
  if (!Number.isSafeInteger(pageNum) || pageNum < 1 || !Number.isSafeInteger(limitNum) || limitNum < 1 || limitNum > 100) {
    throw new ApiError(400, "Pagination must use a positive page and a limit between 1 and 100.");
  }

  const [items, total, totals] = await Promise.all([
    Donation.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Donation.countDocuments(query),
    Donation.aggregate([
      { $match: { ...query, status: { $in: ["paid", "partially_refunded"] } } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: { $subtract: ["$amount", { $divide: [{ $ifNull: ["$refundedAmountInPaise", 0] }, 100] }] } },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  res.status(200).json({
    success: true,
    data: items,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      paidTotalAmount: totals[0]?.totalAmount ?? 0,
      paidCount: totals[0]?.count ?? 0,
    },
  });
}

export async function getOne(req, res) {
  const query = Donation.findById(req.params.id);
  if (req.admin.role === "superadmin") query.select("+panNumber");
  const donation = await query;
  if (!donation) throw new ApiError(404, "Donation not found.");
  res.status(200).json({ success: true, data: donation });
}

/** Admin-facing internal note only — never touches `status`/payment fields,
 * which are exclusively set by signature-verified backend flows. */
export async function updateNote(req, res) {
  const donation = await Donation.findByIdAndUpdate(
    req.params.id,
    { $set: { adminNote: req.body.adminNote } },
    { new: true },
  );
  if (!donation) throw new ApiError(404, "Donation not found.");
  res.status(200).json({ success: true, message: "Note updated.", data: donation });
}

function csvField(value) {
  const str = value === null || value === undefined ? "" : String(value);
  // Prevent CSV/formula injection: a field opened in Excel/Sheets that
  // starts with =, +, -, or @ can execute as a formula. Prefixing with a
  // tab (kept inside the quoted field) neutralizes that without changing
  // the visible value for anything else.
  const safe = /^[=+\-@]/.test(str) ? `\t${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function exportCsv(req, res) {
  const { status, from, to, search } = req.query;
  const query = buildQuery({ status, from, to, search });
  const items = await Donation.find(query).sort({ createdAt: -1 });

  const header = [
    "Date",
    "Receipt Number",
    "Donor Name",
    "Email",
    "Phone",
    "Amount (INR)",
    "Status",
    "Purpose",
    "Anonymous",
    "Razorpay Order ID",
    "Razorpay Payment ID",
    "Refunded Amount (INR)",
  ];

  const rows = items.map((d) =>
    [
      d.createdAt.toISOString(),
      d.receiptNumber ?? "",
      d.donorName,
      d.donorEmail,
      d.donorPhone,
      d.amount,
      d.status,
      d.purpose ?? "",
      d.isAnonymous ? "Yes" : "No",
      d.razorpayOrderId,
      d.razorpayPaymentId ?? "",
      ((d.refundedAmountInPaise ?? 0) / 100).toFixed(2),
    ]
      .map(csvField)
      .join(","),
  );

  const csv = [header.map(csvField).join(","), ...rows].join("\r\n");

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="donations-${Date.now()}.csv"`);
  res.status(200).send(csv);
}

export async function getReceipt(req, res) {
  const donation = await Donation.findById(req.params.id);
  if (!donation) throw new ApiError(404, "Donation not found.");
  if (!["paid", "partially_refunded"].includes(donation.status)) {
    throw new ApiError(400, "A receipt is only available for completed donations.");
  }
  res.status(200).json({
    success: true,
    data: {
      receiptNumber: donation.receiptNumber,
      donorName: donation.isAnonymous ? "Anonymous Donor" : donation.donorName,
      amount: donation.amount,
      currency: donation.currency,
      purpose: donation.purpose,
      paidAt: donation.paidAt,
      razorpayPaymentId: donation.razorpayPaymentId,
      refundedAmountInPaise: donation.refundedAmountInPaise ?? 0,
    },
  });
}
