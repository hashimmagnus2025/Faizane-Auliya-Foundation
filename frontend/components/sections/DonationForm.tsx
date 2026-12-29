"use client";

import { useState } from "react";
import { AlertCircle, HandHeart, ShieldCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { publicApiUrl } from "@/lib/public-api";

type Category = { id: string; name: string };

type Status = "idle" | "submitting" | "success" | "error";

/**
 * Collects donor details and records a donation pledge on the backend.
 * There is no payment gateway here — this is a record of intent for the
 * admin team to follow up on, shown alongside the bank transfer details.
 */
export function DonationForm({ categories }: { categories: Category[] }) {
  const [customAmount, setCustomAmount] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const amount = customAmount ? Number(customAmount) : null;
  const busy = status === "submitting";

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

    setStatus("submitting");
    try {
      const res = await fetch(publicApiUrl("/api/public/donations/pledge"), {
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
      const body = await res.json();
      if (!res.ok) {
        setError(body?.error?.message ?? "Unable to record your donation. Please try again.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setError("Unable to reach the server. Please try again.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-8 text-center">
        <ShieldCheck className="h-10 w-10 text-green-700" strokeWidth={1.5} />
        <h3 className="font-display text-h4 text-green-900">Thank you for your donation</h3>
        <p className="text-body-sm text-neutral-600">
          We&rsquo;ve recorded your donation. If you&rsquo;re sending it by bank
          transfer, please use the details alongside this form — our team will
          follow up with you shortly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      {error ? (
        <div className="flex items-start gap-2 rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <label className="flex flex-col gap-1.5 text-label uppercase text-neutral-600">
        Amount
        <input
          type="number"
          min={50}
          max={500000}
          step={1}
          placeholder="Amount (₹)"
          value={customAmount}
          onChange={(e) => setCustomAmount(e.target.value)}
          className="mt-1 w-full rounded-sm border border-neutral-200 px-3 py-2.5 text-body-sm normal-case text-charcoal focus-visible:border-gold-500 focus-visible:outline-none"
        />
      </label>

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
        {busy ? "Submitting…" : "Submit donation"}
      </Button>
      <p className="text-caption text-neutral-500">
        This records your donation with our team. For bank transfers, use the
        details alongside this form.
      </p>
    </form>
  );
}
