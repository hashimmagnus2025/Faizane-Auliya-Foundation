"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2, Mail, MailOpen, Archive } from "lucide-react";

type Submission = {
  _id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: "new" | "read" | "archived";
  createdAt: string;
};

export function MessagesManager({ isSuperadmin }: { isSuperadmin: boolean }) {
  const [items, setItems] = useState<Submission[] | null>(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const params = filter ? `?status=${filter}` : "";
    const res = await fetch(`/api/admin/contact-submissions${params}`);
    const body = await res.json();
    if (res.ok) setItems(body.data);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const setStatus = async (s: Submission, status: Submission["status"]) => {
    await fetch(`/api/admin/contact-submissions/${s._id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };

  const remove = async (s: Submission) => {
    const res = await fetch(`/api/admin/contact-submissions/${s._id}`, { method: "DELETE" });
    if (res.status === 403) {
      const message = "Only a superadmin can delete messages.";
      setError(message);
      toast.error(message);
    } else if (res.ok) {
      toast.success("Message deleted.");
    }
    load();
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-h2 text-green-900">Messages</h1>
        <p className="mt-1 text-body-sm text-neutral-600">Submissions from the public contact form.</p>
      </div>

      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-4 text-body-sm text-error">{error}</div> : null}

      <div className="flex gap-2">
        {["", "new", "read", "archived"].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-3 py-1.5 text-caption font-semibold uppercase ${filter === s ? "bg-green-700 text-white" : "bg-neutral-100 text-neutral-600"}`}
          >
            {s || "All"}
          </button>
        ))}
      </div>

      {items === null ? <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-body-sm text-neutral-500">Loading…</div> : null}
      {items && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center text-body-sm text-neutral-500">No messages.</div>
      ) : null}

      <div className="flex flex-col gap-3">
        {items?.map((s) => (
          <div key={s._id} className="rounded-xl border border-neutral-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium text-charcoal">
                  {s.name} <span className="text-caption text-neutral-500">· {s.email}</span>
                  {s.phone ? <span className="text-caption text-neutral-500"> · {s.phone}</span> : null}
                </p>
                {s.subject ? <p className="text-body-sm text-neutral-600">{s.subject}</p> : null}
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-1 text-caption font-semibold uppercase ${
                  s.status === "new" ? "bg-gold-50 text-gold-700" : s.status === "read" ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"
                }`}
              >
                {s.status}
              </span>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-body-sm text-neutral-700">{s.message}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-caption text-neutral-400">{new Date(s.createdAt).toLocaleString("en-IN")}</span>
              <div className="flex gap-2">
                {s.status !== "read" ? (
                  <button type="button" onClick={() => setStatus(s, "read")} className="rounded p-1.5 hover:bg-neutral-100" title="Mark read">
                    <MailOpen className="h-4 w-4" />
                  </button>
                ) : (
                  <button type="button" onClick={() => setStatus(s, "new")} className="rounded p-1.5 hover:bg-neutral-100" title="Mark unread">
                    <Mail className="h-4 w-4" />
                  </button>
                )}
                {s.status !== "archived" ? (
                  <button type="button" onClick={() => setStatus(s, "archived")} className="rounded p-1.5 hover:bg-neutral-100" title="Archive">
                    <Archive className="h-4 w-4" />
                  </button>
                ) : null}
                {isSuperadmin ? (
                  <button type="button" onClick={() => remove(s)} className="rounded p-1.5 text-error hover:bg-error/5" title="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
