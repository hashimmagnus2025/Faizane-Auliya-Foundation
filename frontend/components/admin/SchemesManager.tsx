"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImageUploadField, type UploadedImage } from "@/components/admin/ImageUploadField";

type Scheme = {
  _id: string;
  slug: string;
  title: string;
  description: string;
  icon: string | null;
  reach: string | null;
  image: UploadedImage | null;
  benefits: string[];
  order: number;
  published: boolean;
};

const EMPTY_FORM = { slug: "", title: "", description: "", icon: "", reach: "", image: null as UploadedImage | null, benefits: [] as string[] };

export function SchemesManager() {
  const [items, setItems] = useState<Scheme[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Scheme | "new" | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [benefitInput, setBenefitInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Scheme | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setError(null);
    try {
      const res = await fetch("/api/admin/schemes");
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? "Failed to load schemes.");
      setItems(body.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load schemes.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startCreate = () => {
    setForm(EMPTY_FORM);
    setFormError(null);
    setEditing("new");
  };
  const startEdit = (s: Scheme) => {
    setForm({ slug: s.slug, title: s.title, description: s.description, icon: s.icon ?? "", reach: s.reach ?? "", image: s.image, benefits: s.benefits });
    setFormError(null);
    setEditing(s);
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const isNew = editing === "new";
      const res = await fetch(isNew ? "/api/admin/schemes" : `/api/admin/schemes/${(editing as Scheme)._id}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, icon: form.icon || null, reach: form.reach || null }),
      });
      const body = await res.json();
      if (!res.ok) {
        const message = body?.error?.message ?? "Save failed.";
        setFormError(message);
        toast.error(message);
        return;
      }
      toast.success(isNew ? "Scheme created." : "Scheme updated.");
      setEditing(null);
      await load();
    } catch {
      const message = "Unable to reach the server. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (s: Scheme) => {
    await fetch(`/api/admin/schemes/${s._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !s.published }),
    });
    load();
  };

  const move = async (index: number, direction: -1 | 1) => {
    if (!items) return;
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setItems(reordered);
    await fetch("/api/admin/schemes/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: reordered.map((item, i) => ({ id: item._id, order: i })) }),
    });
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/schemes/${toDelete._id}`, { method: "DELETE" });
      if (res.status === 403) {
        const message = "Only a superadmin can delete schemes.";
        setError(message);
        toast.error(message);
      } else if (res.ok) {
        toast.success("Scheme deleted.");
      }
      setToDelete(null);
      await load();
    } finally {
      setDeleting(false);
    }
  };

  const inputCls = "rounded-sm border border-neutral-200 px-3 py-2 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-h2 text-green-900">Schemes &amp; Programmes</h1>
          <p className="mt-1 text-body-sm text-neutral-600">Government welfare schemes and in-house programmes the foundation helps families access.</p>
        </div>
        <Button variant="primary" size="sm" onClick={startCreate}>
          <Plus className="h-4 w-4" />
          New scheme
        </Button>
      </div>

      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-4 text-body-sm text-error">{error}</div> : null}
      {items === null && !error ? <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-body-sm text-neutral-500">Loading…</div> : null}
      {items && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center text-body-sm text-neutral-500">No schemes yet.</div>
      ) : null}

      {items && items.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-left text-body-sm">
            <thead className="border-b border-neutral-200 bg-neutral-100 text-caption uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((s, i) => (
                <tr key={s._id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1 hover:bg-neutral-100 disabled:opacity-30">
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded p-1 hover:bg-neutral-100 disabled:opacity-30">
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-charcoal">{s.title}</td>
                  <td className="px-4 py-3 text-neutral-500">{s.slug}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => togglePublished(s)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-semibold uppercase ${s.published ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"}`}
                    >
                      {s.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {s.published ? "Published" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => startEdit(s)} className="rounded p-1.5 hover:bg-neutral-100" aria-label={`Edit ${s.title}`}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setToDelete(s)} className="rounded p-1.5 text-error hover:bg-error/5" aria-label={`Delete ${s.title}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {editing ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-charcoal/50 p-4">
          <form onSubmit={onSave} className="flex max-h-[90vh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-xl bg-white p-6 shadow-lg">
            <h2 className="font-display text-h3 text-green-900">{editing === "new" ? "New scheme" : "Edit scheme"}</h2>
            {formError ? <div className="rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">{formError}</div> : null}

            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Slug</label>
              <input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inputCls} placeholder="bal-sangopan-yojana" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Title</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Description</label>
              <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Icon (lucide name, optional)</label>
              <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className={inputCls} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Verified reach (optional)</label>
              <input value={form.reach} onChange={(e) => setForm({ ...form, reach: e.target.value })} className={inputCls} placeholder="Only enter a foundation-verified figure" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Benefits</label>
              <div className="flex flex-col gap-2">
                {form.benefits.map((b, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 rounded-md bg-neutral-100 px-3 py-2 text-body-sm">
                    <span>{b}</span>
                    <button type="button" onClick={() => setForm({ ...form, benefits: form.benefits.filter((_, bi) => bi !== i) })}>
                      <X className="h-4 w-4 text-neutral-500" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={benefitInput}
                  onChange={(e) => setBenefitInput(e.target.value)}
                  className={`${inputCls} flex-1`}
                  placeholder="Add a benefit and press Add"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (!benefitInput.trim()) return;
                    setForm({ ...form, benefits: [...form.benefits, benefitInput.trim()] });
                    setBenefitInput("");
                  }}
                >
                  Add
                </Button>
              </div>
            </div>

            <ImageUploadField module="schemes" label="Image (optional)" value={form.image} onChange={(image) => setForm({ ...form, image })} />

            <div className="mt-2 flex justify-end gap-3">
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)} disabled={saving}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this scheme?"
        body={`"${toDelete?.title}" will be removed from the public website immediately.`}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
        busy={deleting}
      />
    </div>
  );
}
