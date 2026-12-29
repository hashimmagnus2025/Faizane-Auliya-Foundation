"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImageUploadField, type UploadedImage } from "@/components/admin/ImageUploadField";

type Testimonial = {
  _id: string;
  name: string;
  role: string | null;
  quote: string;
  photo: UploadedImage | null;
  order: number;
  published: boolean;
};

const EMPTY_FORM = { name: "", role: "", quote: "", photo: null as UploadedImage | null };

export function TestimonialsManager() {
  const [items, setItems] = useState<Testimonial[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Testimonial | "new" | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Testimonial | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setError(null);
    try {
      const res = await fetch("/api/admin/testimonials");
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? "Failed to load testimonials.");
      setItems(body.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load testimonials.");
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

  const startEdit = (t: Testimonial) => {
    setForm({ name: t.name, role: t.role ?? "", quote: t.quote, photo: t.photo });
    setFormError(null);
    setEditing(t);
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const isNew = editing === "new";
      const res = await fetch(isNew ? "/api/admin/testimonials" : `/api/admin/testimonials/${(editing as Testimonial)._id}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, role: form.role || null }),
      });
      const body = await res.json();
      if (!res.ok) {
        const message = body?.error?.message ?? "Save failed.";
        setFormError(message);
        toast.error(message);
        return;
      }
      toast.success(isNew ? "Testimonial created." : "Testimonial updated.");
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

  const togglePublished = async (t: Testimonial) => {
    await fetch(`/api/admin/testimonials/${t._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !t.published }),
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
    await fetch("/api/admin/testimonials/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: reordered.map((item, i) => ({ id: item._id, order: i })) }),
    });
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/testimonials/${toDelete._id}`, { method: "DELETE" });
      if (res.status === 403) {
        const message = "Only a superadmin can delete testimonials.";
        setError(message);
        toast.error(message);
      } else if (res.ok) {
        toast.success("Testimonial deleted.");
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
          <h1 className="font-display text-h2 text-green-900">Testimonials</h1>
          <p className="mt-1 text-body-sm text-neutral-600">Manage quotes shown from verified beneficiaries and supporters.</p>
        </div>
        <Button variant="primary" size="sm" onClick={startCreate}>
          <Plus className="h-4 w-4" />
          New testimonial
        </Button>
      </div>

      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-4 text-body-sm text-error">{error}</div> : null}

      {items === null && !error ? (
        <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-body-sm text-neutral-500">Loading…</div>
      ) : null}

      {items && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center text-body-sm text-neutral-500">
          No testimonials yet. Add the first one.
        </div>
      ) : null}

      {items && items.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-left text-body-sm">
            <thead className="border-b border-neutral-200 bg-neutral-100 text-caption uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Quote</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((t, i) => (
                <tr key={t._id} className="border-b border-neutral-100 last:border-0">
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
                  <td className="px-4 py-3 font-medium text-charcoal">
                    {t.name}
                    {t.role ? <div className="text-caption text-neutral-500">{t.role}</div> : null}
                  </td>
                  <td className="max-w-sm truncate px-4 py-3 text-neutral-600">{t.quote}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => togglePublished(t)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-semibold uppercase ${t.published ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"}`}
                    >
                      {t.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {t.published ? "Published" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => startEdit(t)} className="rounded p-1.5 hover:bg-neutral-100" aria-label={`Edit ${t.name}`}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setToDelete(t)} className="rounded p-1.5 text-error hover:bg-error/5" aria-label={`Delete ${t.name}`}>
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
            <h2 className="font-display text-h3 text-green-900">{editing === "new" ? "New testimonial" : "Edit testimonial"}</h2>
            {formError ? <div className="rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">{formError}</div> : null}

            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Role (optional)</label>
              <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputCls} placeholder="Parent, Beneficiary, Volunteer…" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Quote</label>
              <textarea required rows={4} value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} className={inputCls} />
            </div>

            <ImageUploadField module="testimonials" label="Photo (optional)" value={form.photo} onChange={(photo) => setForm({ ...form, photo })} />

            <div className="mt-2 flex justify-end gap-3">
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)} disabled={saving}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this testimonial?"
        body={`"${toDelete?.name}" will be removed from the public website immediately.`}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
        busy={deleting}
      />
    </div>
  );
}
