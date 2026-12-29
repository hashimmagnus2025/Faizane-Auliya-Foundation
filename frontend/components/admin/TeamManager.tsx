"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImageUploadField, type UploadedImage } from "@/components/admin/ImageUploadField";

type Member = {
  _id: string;
  name: string;
  role: string;
  bio: string | null;
  photo: UploadedImage | null;
  isPresident: boolean;
  order: number;
  published: boolean;
};

const EMPTY_FORM = { name: "", role: "", bio: "", photo: null as UploadedImage | null, isPresident: false };

export function TeamManager() {
  const [items, setItems] = useState<Member[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Member | "new" | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setError(null);
    try {
      const res = await fetch("/api/admin/team");
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? "Failed to load team.");
      setItems(body.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load team.");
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

  const startEdit = (m: Member) => {
    setForm({ name: m.name, role: m.role, bio: m.bio ?? "", photo: m.photo, isPresident: m.isPresident });
    setFormError(null);
    setEditing(m);
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const isNew = editing === "new";
      const payload = { ...form, bio: form.bio || null };
      const res = await fetch(isNew ? "/api/admin/team" : `/api/admin/team/${(editing as Member)._id}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) {
        const message = body?.error?.message ?? "Save failed.";
        setFormError(message);
        toast.error(message);
        return;
      }
      toast.success(isNew ? "Team member created." : "Team member updated.");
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

  const togglePublished = async (m: Member) => {
    await fetch(`/api/admin/team/${m._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !m.published }),
    });
    load();
  };

  const makePresident = async (m: Member) => {
    await fetch(`/api/admin/team/${m._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPresident: true }),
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
    await fetch("/api/admin/team/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: reordered.map((item, i) => ({ id: item._id, order: i })) }),
    });
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/team/${toDelete._id}`, { method: "DELETE" });
      if (res.ok) toast.success("Team member deleted.");
      else toast.error("Delete failed.");
      setToDelete(null);
      await load();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-h2 text-green-900">Team</h1>
          <p className="mt-1 text-body-sm text-neutral-600">Manage the governing body shown on the Team page.</p>
        </div>
        <Button variant="primary" size="sm" onClick={startCreate}>
          <Plus className="h-4 w-4" />
          New member
        </Button>
      </div>

      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-4 text-body-sm text-error">{error}</div> : null}
      {items === null && !error ? (
        <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-body-sm text-neutral-500">Loading…</div>
      ) : null}
      {items && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center text-body-sm text-neutral-500">
          No team members yet.
        </div>
      ) : null}

      {items && items.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-left text-body-sm">
            <thead className="border-b border-neutral-200 bg-neutral-100 text-caption uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">President</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((m, i) => (
                <tr key={m._id} className="border-b border-neutral-100 last:border-0">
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
                  <td className="px-4 py-3 font-medium text-charcoal">{m.name}</td>
                  <td className="px-4 py-3 text-neutral-500">{m.role}</td>
                  <td className="px-4 py-3">
                    {m.isPresident ? (
                      <span className="inline-flex items-center gap-1 text-gold-600">
                        <Star className="h-4 w-4 fill-current" /> President
                      </span>
                    ) : (
                      <button type="button" onClick={() => makePresident(m)} className="text-caption text-neutral-400 underline hover:text-gold-600">
                        Make President
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => togglePublished(m)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-semibold uppercase ${m.published ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"}`}
                    >
                      {m.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {m.published ? "Published" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => startEdit(m)} className="rounded p-1.5 hover:bg-neutral-100" aria-label={`Edit ${m.name}`}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => setToDelete(m)} className="rounded p-1.5 text-error hover:bg-error/5" aria-label={`Delete ${m.name}`}>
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
            <h2 className="font-display text-h3 text-green-900">{editing === "new" ? "New team member" : "Edit team member"}</h2>
            {formError ? <div className="rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">{formError}</div> : null}

            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-sm border border-neutral-200 px-3 py-2 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Role</label>
              <input required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-sm border border-neutral-200 px-3 py-2 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">Bio (optional)</label>
              <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="rounded-sm border border-neutral-200 px-3 py-2 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none" />
            </div>
            <label className="flex items-center gap-2 text-body-sm text-charcoal">
              <input type="checkbox" checked={form.isPresident} onChange={(e) => setForm({ ...form, isPresident: e.target.checked })} />
              Set as President (unsets any other)
            </label>

            <ImageUploadField module="team" label="Photo" value={form.photo} onChange={(photo) => setForm({ ...form, photo })} />

            <div className="mt-2 flex justify-end gap-3">
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this team member?"
        body={`"${toDelete?.name}" will be removed from the public website immediately.`}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
        busy={deleting}
      />
    </div>
  );
}
