"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { AlertCircle, HandHeart, ShieldCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { publicApiUrl } from "@/lib/public-api";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

type Tier = { amount: number; label: string | null };
type Category = { id: string; name: string };
type ReceiptDetails = {
  status: string;
  amount: number;
  currency: string;
  purpose: string | null;
  receiptNumber: string | null;
  paidAt: string | null;
  refundedAmountInPaise: number;
  donorName: string;
};

type Status = "idle" | "creating-order" | "awaiting-payment" | "verifying" | "pending" | "success" | "error";

/**
 * Collects donor details, creates a Razorpay order via the backend (which
 * is the only place the actual charge amount is decided), opens Razorpay
 * Checkout, and sends the resulting signature to the backend's /verify
 * endpoint. The success state shown here only ever reflects what the
 * backend confirmed — a Razorpay Checkout "success" callback is never
 * treated as a completed donation on its own.
 */
export function DonationForm({ tiers, categories }: { tiers: Tier[]; categories: Category[] }) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(tiers[0]?.amount ?? null);
  const [customAmount, setCustomAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [receiptNumber, setReceiptNumber] = useState<string | null>(null);
  const [receiptDetails, setReceiptDetails] = useState<ReceiptDetails | null>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [statusToken, setStatusToken] = useState<string | null>(null);
  const [pollVersion, setPollVersion] = useState(0);
  const paymentSubmitted = useRef(false);

  const amount = customAmount ? Number(customAmount) : selectedAmount;
  const busy = status === "creating-order" || status === "awaiting-payment" || status === "verifying" || status === "pending";

  useEffect(() => {
    if (status !== "pending" || !statusToken) return;
    let active = true;
    let attempts = 0;
    const poll = async () => {
      try {
        const res = await fetch(publicApiUrl("/api/public/donations/status"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ statusToken }),
        });
        if (!res.ok) return;
        const body = await res.json();
        if (!active) return;
        if (body.data.status === "paid" || body.data.status === "partially_refunded") {
          setReceiptDetails(body.data);
          setReceiptNumber(body.data.receiptNumber);
          setStatus("success");
        } else if (body.data.status === "failed" || body.data.status === "refunded") {
          setError(body.data.status === "failed" ? "The payment was not completed. You can try donating again." : "This donation was refunded.");
          setStatus("error");
        }
      } catch {
        // Keep the pending state while the status endpoint is temporarily unreachable.
      }
    };
    void poll();
    const timer = window.setInterval(() => {
      attempts += 1;
      if (attempts >= 24) {
        window.clearInterval(timer);
        return;
      }
      void poll();
    }, 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [status, statusToken, pollVersion]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (amount === null || !Number.isInteger(amount) || amount < 50 || amount > 500000) {
      setError("Donation amount must be a whole number between ₹50 and ₹5,00,000.");
      return;
    }
    if (!donorName.trim() || !donorEmail.trim() || !donorPhone.trim()) {
      setError("Please fill in your name, email and phone number.");
      return;
    }
    if (!categoryId) {
      setError("Please select a donation category.");
      return;
    }
    const normalizedPan = panNumber.trim().toUpperCase();
    if (normalizedPan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(normalizedPan)) {
      setError("Enter a valid PAN number.");
      return;
    }
    if (!scriptReady) {
      setError("Payment gateway is still loading. Please try again in a moment.");
      return;
    }

    setStatus("creating-order");
    try {
      const orderRes = await fetch(publicApiUrl("/api/public/donations/order"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorName,
          donorEmail,
          donorPhone,
          amount,
          categoryId,
          panNumber: normalizedPan || undefined,
          isAnonymous,
        }),
      });
      const orderBody = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderBody?.error?.message ?? "Unable to start the donation. Please try again.");
        setStatus("error");
        return;
      }

      const { orderId, amount: amountInPaise, currency, keyId, statusToken: newStatusToken } = orderBody.data;
      setStatusToken(newStatusToken);
      setStatus("awaiting-payment");

      const razorpay = new window.Razorpay({
        key: keyId,
        order_id: orderId,
        amount: amountInPaise,
        currency,
        name: "Faizane Auliya Foundation",
        description: "Donation",
        prefill: { name: donorName, email: donorEmail, contact: donorPhone },
        theme: { color: "#1f6b3f" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          paymentSubmitted.current = true;
          setStatus("verifying");
          try {
            const verifyRes = await fetch(publicApiUrl("/api/public/donations/verify"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyBody = await verifyRes.json();
            if (!verifyRes.ok) {
              if (verifyRes.status >= 500) {
                setStatus("pending");
                return;
              }
              setError(verifyBody?.error?.message ?? "Payment could not be verified.");
              setStatus("error");
              return;
            }
            setStatus("pending");
          } catch {
            setStatus("pending");
          }
        },
        modal: {
          ondismiss: () => {
            if (!paymentSubmitted.current) setStatus("idle");
          },
        },
      });
      paymentSubmitted.current = false;
      razorpay.open();
    } catch {
      setError("Unable to reach the payment gateway. Please try again.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div role="status" className="donation-receipt-print-target flex flex-col items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-8 text-center">
        <ShieldCheck className="h-10 w-10 text-green-700" strokeWidth={1.5} />
        <h3 className="font-display text-h4 text-green-900">Thank you for your donation</h3>
        <p className="text-body-sm text-neutral-600">
          Your contribution has been confirmed by Razorpay.
          {receiptNumber ? (
            <>
              {" "}Receipt number: <strong>{receiptNumber}</strong>.
            </>
          ) : null}
        </p>
        {receiptDetails ? (
          <dl className="grid w-full max-w-sm gap-2 rounded-lg border border-green-200 bg-white p-4 text-left text-body-sm sm:grid-cols-2">
            <dt className="text-neutral-500">Donor</dt><dd>{receiptDetails.donorName}</dd>
            <dt className="text-neutral-500">Amount</dt><dd>₹{receiptDetails.amount.toLocaleString("en-IN")} {receiptDetails.currency}</dd>
            <dt className="text-neutral-500">Date</dt><dd>{receiptDetails.paidAt ? new Date(receiptDetails.paidAt).toLocaleDateString("en-IN") : "—"}</dd>
            <dt className="text-neutral-500">Purpose</dt><dd>{receiptDetails.purpose || "General donation"}</dd>
            {receiptDetails.refundedAmountInPaise ? (
              <><dt className="text-neutral-500">Refunded</dt><dd>₹{(receiptDetails.refundedAmountInPaise / 100).toLocaleString("en-IN")}</dd></>
            ) : null}
          </dl>
        ) : null}
        {receiptDetails ? (
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>Print receipt</Button>
        ) : null}
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-xl border border-gold-200 bg-gold-50 p-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold-700" strokeWidth={1.5} />
        <h3 className="font-display text-h4 text-green-900">Payment confirmation pending</h3>
        <p className="text-body-sm text-neutral-600">Your payment details were received. We are waiting for confirmation from Razorpay; this page will update automatically.</p>
        <p className="text-caption text-neutral-500">Please do not submit another donation while confirmation is pending.</p>
        <Button type="button" variant="outline" size="sm" onClick={() => setPollVersion((value) => value + 1)}>Check status again</Button>
      </div>
    );
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" onReady={() => setScriptReady(true)} />
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        {error ? (
          <div className="flex items-start gap-2 rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        ) : null}

        <div>
          <label className="text-label uppercase text-neutral-600">Amount</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {tiers.map((t) => (
              <button
                key={t.amount}
                type="button"
                onClick={() => {
                  setSelectedAmount(t.amount);
                  setCustomAmount("");
                }}
                className={`rounded-md border px-4 py-2 text-body-sm font-medium transition-colors ${
                  selectedAmount === t.amount && !customAmount
                    ? "border-green-700 bg-green-700 text-white"
                    : "border-neutral-200 bg-white text-charcoal hover:border-green-400"
                }`}
              >
                ₹{t.amount}
                {t.label ? <span className="ml-1 opacity-75">· {t.label}</span> : null}
              </button>
            ))}
          </div>
          <input
            type="number"
            min={50}
            max={500000}
            step={1}
            placeholder="Custom amount (₹)"
            value={customAmount}
            onChange={(e) => {
              setCustomAmount(e.target.value);
              setSelectedAmount(null);
            }}
            className="mt-3 w-full rounded-sm border border-neutral-200 px-3 py-2.5 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            placeholder="Full name"
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            className="rounded-sm border border-neutral-200 px-3 py-2.5 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={donorEmail}
            onChange={(e) => setDonorEmail(e.target.value)}
            className="rounded-sm border border-neutral-200 px-3 py-2.5 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none"
          />
        </div>
        <input
          required
          type="tel"
          placeholder="Phone number"
          value={donorPhone}
          onChange={(e) => setDonorPhone(e.target.value)}
          className="rounded-sm border border-neutral-200 px-3 py-2.5 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none"
        />

        <label className="flex flex-col gap-1.5 text-label uppercase text-neutral-600">
          Donation category
          <select
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={categories.length === 0}
            className="rounded-sm border border-neutral-200 bg-white px-3 py-2.5 text-body-sm normal-case text-charcoal focus-visible:border-gold-500 focus-visible:outline-none disabled:bg-neutral-100"
          >
            <option value="">
              {categories.length ? "Select a category" : "No categories available"}
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          {categories.length === 0 ? (
            <span className="normal-case text-caption text-neutral-500">
              Donation categories are being set up. Please try again later.
            </span>
          ) : null}
        </label>

        <label className="flex flex-col gap-1.5 text-label uppercase text-neutral-600">
          PAN No. <span className="normal-case text-caption text-neutral-500">(optional)</span>
          <input
            type="text"
            autoComplete="off"
            maxLength={10}
            pattern="[A-Za-z]{5}[0-9]{4}[A-Za-z]"
            placeholder="ABCDE1234F"
            value={panNumber}
            onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
            className="rounded-sm border border-neutral-200 px-3 py-2.5 text-body-sm uppercase focus-visible:border-gold-500 focus-visible:outline-none"
          />
        </label>

        <label className="flex items-center gap-2 text-body-sm text-neutral-600">
          <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} />
          Donate anonymously
        </label>

        <Button type="submit" variant="primary" size="lg" disabled={busy || categories.length === 0} className="w-full">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <HandHeart className="h-5 w-5" strokeWidth={1.75} />}
          {status === "creating-order"
            ? "Starting…"
            : status === "verifying"
              ? "Confirming payment…"
              : "Donate now"}
        </Button>
        <p className="text-caption text-neutral-500">
          Payments are processed securely by Razorpay. We never store your card or UPI details.
        </p>
      </form>
    </>
  );
}
