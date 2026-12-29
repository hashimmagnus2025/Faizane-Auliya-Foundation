"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImageUploadField, type UploadedImage } from "@/components/admin/ImageUploadField";

type PressRelease = {
  _id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string | null;
  date: string;
  image: UploadedImage | null;
  order: number;
  published: boolean;
};

const EMPTY_FORM = {
  slug: "",
  title: "",
  excerpt: "",
  body: "",
  date: new Date().toISOString().slice(0, 10),
  image: null as UploadedImage | null,
};

export function PressReleasesManager() {
  const [items, setItems] = useState<PressRelease[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<PressRelease | "new" | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<PressRelease | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setError(null);
    try {
      const res = await fetch("/api/admin/press-releases");
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? "Failed to load press releases.");
      setItems(body.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load press releases.");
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
  const startEdit = (p: PressRelease) => {
    setForm({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      body: p.body ?? "",
      date: p.date.slice(0, 10),
      image: p.image,
    });
    setFormError(null);
    setEditing(p);
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const isNew = editing === "new";
      const res = await fetch(isNew ? "/api/admin/press-releases" : `/api/admin/press-releases/${(editing as PressRelease)._id}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, body: form.body || null }),
      });
      const body = await res.json();
      if (!res.ok) {
        const message = body?.error?.message ?? "Save failed.";
        setFormError(message);
        toast.error(message);
        return;
      }
      toast.success(isNew ? "Press release created." : "Press release updated.");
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

  const togglePublished = async (p: PressRelease) => {
    await fetch(`/api/admin/press-releases/${p._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !p.published }),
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
    await fetch("/api/admin/press-releases/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: reordered.map((item, i) => ({ id: item._id, order: i })) }),
    });
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/press-releases/${toDelete._id}`, { method: "DELETE" });
      if (res.status === 403) {
        const message = "Only a superadmin can delete press releases.";
        setError(message);
        toast.error(message);
      } else if (res.ok) {
        toast.success("Press release deleted.");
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
          <h1 className="font-display text-h2 text-green-900">Press Releases</h1>
          <p className="mt-1 text-body-sm text-neutral-600">News and press items published on the public website.</p>
        </div>
        <Button variant="primary" size="sm" onClick={startCreate}>
          <Plus className="h-4 w-4" />
          New press release
        </Button>
      </div>

      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-4 text-body-sm text-error">{error}</div> : null}
      {items === null && !error ? <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-body-sm text-neutral-500">Loading…</div> : null}
      {items && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center text-body-sm text-neutral-500">No press releases yet.</div>
      ) : null}

      {items && items.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-left text-body-sm">
            <thead className="border-b border-neutral-200 bg-neutral-100 text-caption uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p, i) => (
                <tr key={p._id} className="border-b border-neutral-100 last:border-0">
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
                  <td className="px-4 py-3 font-medium text-charcoal">{p.title}</td>
                  <td className="px-4 py-3 text-neutral-500">{new Date(p.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => togglePublished(p)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-semibold uppercase ${p.published ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"}`}
                    >
                      {p.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {p.published ? "Published" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => startEdit(p)} className="rounded p-1.5 hover:bg-neutral-100" aria-label={`Edit ${p.title}`}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setToDelete(p)} className="rounded p-1.5 text-error hover:bg-error/5" aria-label={`Delete ${p.title}`}>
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
            <h2 className="font-display text-h3 text-green-900">{editing === "new" ? "New press release" : "Edit press release"}</h2>
            {formError ? <div className="rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">{formError}</div> : null}

            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Slug</label>
              <input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inputCls} placeholder="panchayat-center-inaugurated" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Title</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Date</label>
              <input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputCls} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Excerpt</label>
              <textarea required rows={3} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className={inputCls} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Full body (optional)</label>
              <textarea rows={5} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className={inputCls} />
            </div>

            <ImageUploadField module="press-releases" label="Image (optional)" value={form.image} onChange={(image) => setForm({ ...form, image })} />

            <div className="mt-2 flex justify-end gap-3">
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)} disabled={saving}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this press release?"
        body={`"${toDelete?.title}" will be removed from the public website immediately.`}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
        busy={deleting}
      />
    </div>
  );
}
