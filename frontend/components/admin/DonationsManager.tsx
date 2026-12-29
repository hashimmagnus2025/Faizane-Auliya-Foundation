"use client";

import { useEffect, useState } from "react";
import { Download, Search, Receipt, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

type Donation = {
  _id: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  isAnonymous: boolean;
  amount: number;
  status: "created" | "pending" | "paid" | "failed" | "partially_refunded" | "refunded" | "pledged";
  receiptNumber: string | null;
  razorpayPaymentId: string | null;
  razorpayOrderId: string;
  purpose?: string | null;
  category?: string | null;
  panNumber?: string | null;
  adminNote?: string | null;
  statusHistory?: Array<{
    status: Donation["status"];
    source: string;
    eventId?: string | null;
    paymentId?: string | null;
    note?: string | null;
    occurredAt: string;
  }>;
  refundedAmountInPaise?: number;
  refundHistory?: Array<{ refundId: string; amountInPaise: number; eventId?: string | null; occurredAt: string }>;
  createdAt: string;
};

const STATUS_STYLES: Record<Donation["status"], string> = {
  paid: "bg-green-50 text-green-700",
  created: "bg-neutral-100 text-neutral-500",
  pending: "bg-gold-50 text-gold-700",
  failed: "bg-error/10 text-error",
  partially_refunded: "bg-orange-50 text-orange-700",
  refunded: "bg-blue-50 text-blue-700",
  pledged: "bg-gold-50 text-gold-700",
};

export function DonationsManager({ isSuperadmin }: { isSuperadmin: boolean }) {
  const [items, setItems] = useState<Donation[] | null>(null);
  const [meta, setMeta] = useState<{ total: number; page: number; limit: number; paidTotalAmount: number; paidCount: number } | null>(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [receiptFor, setReceiptFor] = useState<Donation | null>(null);
  const [receipt, setReceipt] = useState<Record<string, unknown> | null>(null);
  const [detail, setDetail] = useState<Donation | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [page, setPage] = useState(1);

  const load = async () => {
    setError(null);
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (search) params.set("search", search);
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      params.set("page", String(page));
      params.set("limit", "20");
      const res = await fetch(`/api/admin/donations?${params.toString()}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? "Failed to load donations.");
      setItems(body.data);
      setMeta(body.meta);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load donations.");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, from, to, page]);

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (page !== 1) {
      setPage(1);
      return;
    }
    load();
  };

  const viewReceipt = async (d: Donation) => {
    setReceiptFor(d);
    setReceipt(null);
    try {
      const res = await fetch(`/api/admin/donations/${d._id}/receipt`);
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? "Failed to load receipt.");
      setReceipt(body.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load receipt.");
    }
  };

  const viewDetails = async (d: Donation) => {
    setDetail(d);
    setAdminNote(d.adminNote ?? "");
    try {
      const res = await fetch(`/api/admin/donations/${d._id}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? "Failed to load donation details.");
      setDetail(body.data);
      setAdminNote(body.data.adminNote ?? "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load donation details.");
    }
  };

  const saveNote = async () => {
    if (!detail) return;
    setSavingNote(true);
    try {
      const res = await fetch(`/api/admin/donations/${detail._id}/note`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminNote: adminNote || null }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? "Failed to save note.");
      setDetail(body.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save note.");
    } finally {
      setSavingNote(false);
    }
  };

  const exportQuery = new URLSearchParams();
  if (status) exportQuery.set("status", status);
  if (search) exportQuery.set("search", search);
  if (from) exportQuery.set("from", from);
  if (to) exportQuery.set("to", to);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-h2 text-green-900">Donations</h1>
        <p className="mt-1 text-body-sm text-neutral-600">All donation pledges submitted via the public donation form.</p>
      </div>

      {meta ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-neutral-200 bg-white p-5">
            <p className="text-label uppercase text-neutral-500">Total received (filtered, paid)</p>
            <p className="mt-1 font-display text-h3 text-green-900">₹{meta.paidTotalAmount.toLocaleString("en-IN")}</p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-white p-5">
            <p className="text-label uppercase text-neutral-500">Paid donations (filtered)</p>
            <p className="mt-1 font-display text-h3 text-green-900">{meta.paidCount}</p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={status}
          onChange={(e) => { setPage(1); setStatus(e.target.value); }}
          className="rounded-sm border border-neutral-200 px-3 py-2 text-body-sm"
        >
          <option value="">All statuses</option>
          <option value="pledged">Pledged</option>
          <option value="paid">Paid</option>
          <option value="created">Created</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="partially_refunded">Partially refunded</option>
          <option value="refunded">Refunded</option>
        </select>
        <form onSubmit={onSearchSubmit} className="flex flex-1 min-w-[220px] gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone, order/payment ID…"
            className="flex-1 rounded-sm border border-neutral-200 px-3 py-2 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none"
          />
          <Button type="submit" variant="outline" size="sm">
            <Search className="h-4 w-4" />
          </Button>
        </form>
        <label className="flex items-center gap-2 text-caption text-neutral-500">
          From
          <input type="date" value={from} onChange={(e) => { setPage(1); setFrom(e.target.value); }} className="rounded-sm border border-neutral-200 px-2 py-2 text-body-sm text-charcoal" />
        </label>
        <label className="flex items-center gap-2 text-caption text-neutral-500">
          To
          <input type="date" value={to} onChange={(e) => { setPage(1); setTo(e.target.value); }} className="rounded-sm border border-neutral-200 px-2 py-2 text-body-sm text-charcoal" />
        </label>
        {isSuperadmin ? (
          <a
            href={`/api/admin/donations/export${exportQuery.size ? `?${exportQuery.toString()}` : ""}`}
            className="inline-flex items-center gap-2 rounded-md border border-green-700 px-3.5 py-2 text-body-sm font-medium text-green-800 hover:bg-green-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </a>
        ) : null}
      </div>

      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-4 text-body-sm text-error">{error}</div> : null}
      {items === null && !error ? <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-body-sm text-neutral-500">Loading…</div> : null}
      {items && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center text-body-sm text-neutral-500">No donations match these filters.</div>
      ) : null}

      {items && items.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-left text-body-sm">
            <thead className="border-b border-neutral-200 bg-neutral-100 text-caption uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Donor</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Receipt</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr key={d._id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-4 py-3 whitespace-nowrap text-neutral-500">{new Date(d.createdAt).toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-charcoal">{d.isAnonymous ? "Anonymous" : d.donorName}</div>
                    <div className="text-caption text-neutral-500">{d.donorEmail}</div>
                  </td>
                  <td className="px-4 py-3 font-medium text-charcoal">₹{d.amount.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">{d.category || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-caption font-semibold uppercase ${STATUS_STYLES[d.status]}`}>
                      {d.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-neutral-500">{d.receiptNumber ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => viewDetails(d)} className="mr-2 rounded px-2 py-1 text-caption font-medium text-green-800 hover:bg-green-50">
                      Details
                    </button>
                    {d.status === "paid" || d.status === "partially_refunded" ? (
                      <button type="button" onClick={() => viewReceipt(d)} className="rounded p-1.5 hover:bg-neutral-100" aria-label="View receipt">
                        <Receipt className="h-4 w-4" />
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {meta && meta.total > meta.limit ? (
        <div className="flex items-center justify-between text-body-sm text-neutral-600">
          <span>Page {meta.page} of {Math.ceil(meta.total / meta.limit)} · {meta.total} donations</span>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button>
            <Button type="button" variant="outline" size="sm" disabled={page >= Math.ceil(meta.total / meta.limit)} onClick={() => setPage((value) => value + 1)}>Next</Button>
          </div>
        </div>
      ) : null}

      {detail ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-charcoal/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-lg">
            <div className="flex items-start justify-between">
              <h2 className="font-display text-h4 text-green-900">Donation details</h2>
              <button type="button" onClick={() => setDetail(null)} aria-label="Close details"><X className="h-5 w-5 text-neutral-500" /></button>
            </div>
            <dl className="mt-4 grid gap-3 text-body-sm sm:grid-cols-2">
              <div><dt className="text-neutral-500">Donor</dt><dd>{detail.isAnonymous ? "Anonymous" : detail.donorName}</dd></div>
              <div><dt className="text-neutral-500">Email / phone</dt><dd>{detail.donorEmail} · {detail.donorPhone}</dd></div>
              <div><dt className="text-neutral-500">Amount / status</dt><dd>₹{detail.amount.toLocaleString("en-IN")} · {detail.status}</dd></div>
              <div><dt className="text-neutral-500">Donation category</dt><dd>{detail.category || detail.purpose || "—"}</dd></div>
              <div><dt className="text-neutral-500">PAN No.</dt><dd>{isSuperadmin ? detail.panNumber || "—" : "Restricted to Super Admin"}</dd></div>
              <div><dt className="text-neutral-500">Refunded</dt><dd>₹{((detail.refundedAmountInPaise ?? 0) / 100).toLocaleString("en-IN")}</dd></div>
              <div className="break-all"><dt className="text-neutral-500">Razorpay order</dt><dd>{detail.razorpayOrderId}</dd></div>
              <div className="break-all"><dt className="text-neutral-500">Razorpay payment</dt><dd>{detail.razorpayPaymentId || "—"}</dd></div>
            </dl>
            <h3 className="mt-6 font-semibold text-charcoal">Transaction history</h3>
            {detail.refundHistory?.length ? (
              <ul className="mt-2 flex flex-col gap-2">
                {detail.refundHistory.map((refund) => (
                  <li key={refund.refundId} className="break-all rounded-md border border-orange-100 bg-orange-50 p-3 text-body-sm">
                    Refund {refund.refundId} · ₹{(refund.amountInPaise / 100).toLocaleString("en-IN")} · {new Date(refund.occurredAt).toLocaleString("en-IN")}
                  </li>
                ))}
              </ul>
            ) : null}
            <ol className="mt-2 flex flex-col gap-2">
              {(detail.statusHistory ?? []).map((entry, index) => (
                <li key={`${entry.eventId ?? entry.status}-${index}`} className="rounded-md bg-neutral-50 p-3 text-body-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <strong className="capitalize">{entry.status} · {entry.source}</strong>
                    <time className="text-caption text-neutral-500">{new Date(entry.occurredAt).toLocaleString("en-IN")}</time>
                  </div>
                  {entry.paymentId ? <p className="mt-1 break-all text-caption text-neutral-600">Payment: {entry.paymentId}</p> : null}
                  {entry.note ? <p className="mt-1 text-caption text-neutral-600">{entry.note}</p> : null}
                </li>
              ))}
              {(detail.statusHistory ?? []).length === 0 ? <li className="text-body-sm text-neutral-500">No transaction events recorded.</li> : null}
            </ol>
            <label className="mt-5 block text-label text-neutral-600">
              Internal admin note
              <textarea value={adminNote} onChange={(e) => setAdminNote(e.target.value)} maxLength={2000} rows={3} className="mt-1 w-full rounded-sm border border-neutral-200 px-3 py-2 text-body-sm text-charcoal" />
            </label>
            <div className="mt-3 flex justify-end">
              <Button type="button" variant="primary" size="sm" disabled={savingNote} onClick={saveNote}>{savingNote ? "Saving…" : "Save note"}</Button>
            </div>
          </div>
        </div>
      ) : null}

      {receiptFor ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-charcoal/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-lg">
            <div className="flex items-start justify-between">
              <h2 className="font-display text-h4 text-green-900">Donation receipt</h2>
              <button type="button" onClick={() => setReceiptFor(null)}>
                <X className="h-5 w-5 text-neutral-500" />
              </button>
            </div>
            {receipt ? (
              <>
                <dl className="mt-4 flex flex-col gap-2 text-body-sm">
                  {Object.entries(receipt).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 border-b border-neutral-100 py-1.5 last:border-0">
                    <dt className="text-neutral-500">{k}</dt>
                    <dd className="text-charcoal">{v ? String(v) : "—"}</dd>
                  </div>
                  ))}
                </dl>
                <div className="mt-4 flex justify-end">
                  <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>Print</Button>
                </div>
              </>
            ) : (
              <p className="mt-4 text-body-sm text-neutral-500">Loading…</p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
