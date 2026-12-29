"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { foundation } from "@/content/site";

type FormState = { mission: string; vision: string };
const EMPTY: FormState = { mission: foundation.mission, vision: foundation.vision };

export function MissionVisionManager() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/pages/mission-vision");
        const body = await res.json();
        if (!res.ok) throw new Error(body?.error?.message ?? "Failed to load content.");
        setForm({
          mission: body?.data?.sections?.mission ?? foundation.mission,
          vision: body?.data?.sections?.vision ?? foundation.vision,
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load content.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch("/api/admin/pages/mission-vision", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections: form }),
      });
      const body = await res.json();
      if (!res.ok) {
        const message = body?.error?.message ?? "Save failed.";
        setError(message);
        toast.error(message);
        return;
      }
      setSuccess(true);
      toast.success("Mission & Vision updated.");
    } catch {
      const message = "Unable to reach the server. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-body-sm text-neutral-500">Loading…</div>;
  }

  const inputCls = "w-full rounded-sm border border-neutral-200 px-3 py-2 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none";

  return (
    <form onSubmit={onSave} className="flex max-w-5xl flex-col gap-6 pb-16">
      <div>
        <h1 className="font-display text-h2 text-green-900">Mission &amp; Vision</h1>
        <p className="mt-1 text-body-sm text-neutral-600">Edit the verified mission and vision statements displayed on the homepage and About page.</p>
      </div>
      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">{error}</div> : null}
      {success ? <div className="rounded-md border border-green-200 bg-green-50 p-3 text-body-sm text-green-800">Saved. The public pages will reflect this immediately.</div> : null}
      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <div className="flex flex-col gap-1.5">
          <label className="text-label uppercase text-neutral-600">Mission</label>
          <textarea required rows={5} maxLength={4000} className={inputCls} value={form.mission} onChange={(e) => setForm({ ...form, mission: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-label uppercase text-neutral-600">Vision</label>
          <textarea required rows={5} maxLength={4000} className={inputCls} value={form.vision} onChange={(e) => setForm({ ...form, vision: e.target.value })} />
        </div>
      </section>
      <div className="flex justify-end">
        <Button type="submit" variant="primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
      </div>
    </form>
  );
}
