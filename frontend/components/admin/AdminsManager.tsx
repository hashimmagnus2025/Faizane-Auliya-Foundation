"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, UserX, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "superadmin" | "editor";
  isActive: boolean;
  lastLoginAt: string | null;
};

export function AdminsManager({ currentAdminId }: { currentAdminId: string }) {
  const [items, setItems] = useState<AdminUser[] | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "editor" as "superadmin" | "editor" });
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    const res = await fetch("/api/admin/admins");
    const body = await res.json();
    if (res.ok) setItems(body.data);
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = await res.json();
      if (!res.ok) {
        const message = body?.error?.message ?? "Failed to create admin.";
        setError(message);
        toast.error(message);
        return;
      }
      toast.success("Admin created.");
      setForm({ name: "", email: "", password: "", role: "editor" });
      load();
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (a: AdminUser) => {
    setError(null);
    const res = await fetch(`/api/admin/admins/${a.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !a.isActive }),
    });
    const body = await res.json();
    if (!res.ok) {
      const message = body?.error?.message ?? "Failed to update.";
      setError(message);
      toast.error(message);
      return;
    }
    toast.success(a.isActive ? "Admin deactivated." : "Admin reactivated.");
    load();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-h2 text-green-900">Admin Users</h1>
        <p className="mt-1 text-body-sm text-neutral-600">Superadmin-only. Editors can manage content but not delete, export donor data, or manage other admins.</p>
      </div>

      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-4 text-body-sm text-error">{error}</div> : null}

      <form onSubmit={create} className="flex flex-wrap items-end gap-3 rounded-xl border border-neutral-200 bg-white p-5">
        <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-sm border border-neutral-200 px-3 py-2 text-body-sm" />
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-sm border border-neutral-200 px-3 py-2 text-body-sm" />
        <input required type="password" placeholder="Temporary password (12+ chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-sm border border-neutral-200 px-3 py-2 text-body-sm" />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as "superadmin" | "editor" })} className="rounded-sm border border-neutral-200 px-3 py-2 text-body-sm">
          <option value="editor">Editor</option>
          <option value="superadmin">Superadmin</option>
        </select>
        <Button type="submit" variant="primary" size="sm" disabled={creating}>
          <Plus className="h-4 w-4" />
          {creating ? "Creating…" : "Create admin"}
        </Button>
      </form>

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-body-sm">
          <thead className="border-b border-neutral-200 bg-neutral-100 text-caption uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items?.map((a) => (
              <tr key={a.id} className="border-b border-neutral-100 last:border-0">
                <td className="px-4 py-3 font-medium text-charcoal">
                  {a.name}
                  {a.id === currentAdminId ? <span className="ml-2 text-caption text-neutral-400">(you)</span> : null}
                </td>
                <td className="px-4 py-3 text-neutral-600">{a.email}</td>
                <td className="px-4 py-3 capitalize text-neutral-600">{a.role}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-caption font-semibold uppercase ${a.isActive ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"}`}>
                    {a.isActive ? "Active" : "Deactivated"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {a.id !== currentAdminId ? (
                    <button type="button" onClick={() => toggleActive(a)} className="rounded p-1.5 hover:bg-neutral-100" title={a.isActive ? "Deactivate" : "Reactivate"}>
                      {a.isActive ? <UserX className="h-4 w-4 text-error" /> : <UserCheck className="h-4 w-4 text-green-700" />}
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
