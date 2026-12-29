"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

type DonationCategory = { _id: string; name: string };

export function DonationCategoriesManager({ isSuperadmin }: { isSuperadmin: boolean }) {
  const [items, setItems] = useState<DonationCategory[] | null>(null);
  const [editing, setEditing] = useState<DonationCategory | "new" | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<DonationCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setError(null);
    try {
      const response = await fetch("/api/admin/donation-categories");
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error?.message ?? "Could not load donation categories.");
      setItems(body.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load donation categories.");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const startCreate = () => {
    setName("");
    setFormError(null);
    setEditing("new");
  };

  const startEdit = (category: DonationCategory) => {
    setName(category.name);
    setFormError(null);
    setEditing(category);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFormError(null);
    try {
      const path = editing === "new"
        ? "/api/admin/donation-categories"
        : `/api/admin/donation-categories/${editing._id}`;
      const response = await fetch(
        path,
        {
          method: editing === "new" ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        },
      );
      const body = await response.json();
      if (!response.ok) {
        const message = body?.error?.message ?? "Could not save this category.";
        setFormError(message);
        toast.error(message);
        return;
      }
      toast.success(editing === "new" ? "Category created." : "Category updated.");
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

  const remove = async () => {
    if (!toDelete) return;
    setDeleting(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/donation-categories/${toDelete._id}`, { method: "DELETE" });
      const body = await response.json();
      if (!response.ok) {
        const message = body?.error?.message ?? "Could not delete this category.";
        setError(message);
        toast.error(message);
        return;
      }
      toast.success("Category deleted.");
      setToDelete(null);
      await load();
    } catch {
      const message = "Unable to reach the server. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  const inputClass =
    "w-full rounded-sm border border-neutral-200 px-3 py-2 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-h2 text-green-900">Donation Categories</h1>
          <p className="mt-1 text-body-sm text-neutral-600">
            These categories appear in the public donation form. Existing donations keep their saved category if it is deleted.
          </p>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={startCreate}>
          <Plus className="h-4 w-4" />
          New category
        </Button>
      </div>

      {error ? <div role="alert" className="rounded-md border border-error/30 bg-error/5 p-4 text-body-sm text-error">{error}</div> : null}
      {items === null && !error ? <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-body-sm text-neutral-500">Loading…</div> : null}
      {items?.length === 0 ? <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center text-body-sm text-neutral-500">No donation categories yet.</div> : null}

      {items && items.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-left text-body-sm">
            <thead className="border-b border-neutral-200 bg-neutral-100 text-caption uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((category) => (
                <tr key={category._id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-charcoal">{category.name}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => startEdit(category)} className="rounded p-1.5 hover:bg-neutral-100" aria-label={`Edit ${category.name}`}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      {isSuperadmin ? (
                        <button type="button" onClick={() => setToDelete(category)} className="rounded p-1.5 text-error hover:bg-error/5" aria-label={`Delete ${category.name}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      ) : null}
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
          <form onSubmit={save} className="flex w-full max-w-md flex-col gap-4 rounded-xl bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-h3 text-green-900">{editing === "new" ? "New category" : "Edit category"}</h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close category form">
                <X className="h-5 w-5 text-neutral-500" />
              </button>
            </div>
            {formError ? <div role="alert" className="rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">{formError}</div> : null}
            <label className="flex flex-col gap-1.5 text-label uppercase text-neutral-600">
              Category name
              <input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className={inputClass} />
            </label>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)} disabled={saving}>Cancel</Button>
              <Button type="submit" variant="primary" size="sm" disabled={saving}>{saving ? "Saving…" : "Save category"}</Button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this donation category?"
        body={`"${toDelete?.name}" will be removed from the donation form. Existing donation records keep their saved category name.`}
        onCancel={() => setToDelete(null)}
        onConfirm={remove}
        busy={deleting}
      />
    </div>
  );
}
