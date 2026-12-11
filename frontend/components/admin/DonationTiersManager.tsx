"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";

type Tier = { _id: string; amount: number; label: string | null; order: number; published: boolean };

export function DonationTiersManager({ isSuperadmin }: { isSuperadmin: boolean }) {
  const [items, setItems] = useState<Tier[] | null>(null);
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/admin/donation-tiers");
    const body = await res.json();
    if (res.ok) setItems(body.data);
  };

  useEffect(() => {
    load();
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/donation-tiers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: Number(amount), label: label || null }),
    });
    const body = await res.json();
    if (!res.ok) {
      setError(body?.error?.message ?? "Failed to add.");
      return;
    }
    setAmount("");
    setLabel("");
    load();
  };

  const togglePublished = async (t: Tier) => {
    await fetch(`/api/admin/donation-tiers/${t._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !t.published }),
    });
    load();
  };

  const remove = async (t: Tier) => {
    const res = await fetch(`/api/admin/donation-tiers/${t._id}`, { method: "DELETE" });
    if (res.status === 403) setError("Only a superadmin can delete suggested amounts.");
    load();
  };

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6">
      <h2 className="font-display text-h4 text-green-900">Suggested donation amounts</h2>
      <p className="mt-1 text-body-sm text-neutral-600">Shown as quick-select buttons on the public donate form, alongside a custom amount field.</p>

      {error ? <div className="mt-3 rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">{error}</div> : null}

      <form onSubmit={add} className="mt-4 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-label uppercase text-neutral-600">Amount (₹)</label>
          <input required type="number" min={50} max={500000} step={1} value={amount} onChange={(e) => setAmount(e.target.value)} className="w-32 rounded-sm border border-neutral-200 px-3 py-2 text-body-sm" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-label uppercase text-neutral-600">Label (optional)</label>
          <input value={label} onChange={(e) => setLabel(e.target.value)} className="w-40 rounded-sm border border-neutral-200 px-3 py-2 text-body-sm" placeholder="Supporter" />
        </div>
        <Button type="submit" variant="primary" size="sm">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </form>

      <div className="mt-5 flex flex-col gap-2">
        {items?.map((t) => (
          <div key={t._id} className="flex items-center justify-between rounded-md border border-neutral-100 px-4 py-2.5 text-body-sm">
            <span>
              ₹{t.amount} {t.label ? <span className="text-neutral-500">· {t.label}</span> : null}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => togglePublished(t)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-semibold uppercase ${t.published ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"}`}
              >
                {t.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                {t.published ? "Shown" : "Hidden"}
              </button>
              {isSuperadmin ? (
                <button type="button" onClick={() => remove(t)} className="rounded p-1.5 text-error hover:bg-error/5">
                  <Trash2 className="h-4 w-4" />
                </button>
              ) : null}
            </div>
          </div>
        ))}
        {items && items.length === 0 ? <p className="text-body-sm text-neutral-500">No suggested amounts yet.</p> : null}
      </div>
    </div>
  );
}
