"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Upload, Trash2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

const ASSET_BASE = process.env.NEXT_PUBLIC_BACKEND_ASSET_URL ?? "";

type GalleryItem = {
  _id: string;
  image: { url: string; filename: string; alt: string; width?: number; height?: number };
  caption: string | null;
  category: string | null;
  tone: "green" | "ivory" | "gold";
  order: number;
  published: boolean;
};

export function GalleryManager() {
  const [items, setItems] = useState<GalleryItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number } | null>(null);
  const [toDelete, setToDelete] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [editingCaption, setEditingCaption] = useState<string | null>(null);
  const [captionDraft, setCaptionDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setError(null);
    try {
      const res = await fetch("/api/admin/gallery");
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? "Failed to load gallery.");
      setItems(body.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load gallery.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onPickFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadProgress({ done: 0, total: files.length });
    setError(null);

    const uploaded: Array<{ url: string; filename: string; width?: number; height?: number }> = [];
    for (const file of files) {
      try {
        const form = new FormData();
        form.append("image", file);
        const res = await fetch("/api/admin/uploads/gallery", { method: "POST", body: form });
        const body = await res.json();
        if (res.ok) {
          uploaded.push({ url: body.data.url, filename: body.data.filename, width: body.data.width, height: body.data.height });
        }
      } catch {
        // continue with the rest; reported collectively below if all fail
      }
      setUploadProgress((p) => (p ? { ...p, done: p.done + 1 } : p));
    }

    if (uploaded.length === 0) {
      const message = "No images could be uploaded.";
      setError(message);
      toast.error(message);
    } else {
      await fetch("/api/admin/gallery/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: uploaded.map((img) => ({ image: { ...img, alt: "Faizane Auliya Foundation activity photograph" } })) }),
      });
      toast.success(uploaded.length === 1 ? "Photo uploaded." : `${uploaded.length} photos uploaded.`);
      await load();
    }

    setUploading(false);
    setUploadProgress(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const togglePublished = async (item: GalleryItem) => {
    await fetch(`/api/admin/gallery/${item._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !item.published }),
    });
    load();
  };

  const saveCaption = async (item: GalleryItem) => {
    await fetch(`/api/admin/gallery/${item._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caption: captionDraft || null }),
    });
    toast.success("Caption updated.");
    setEditingCaption(null);
    load();
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/gallery/${toDelete._id}`, { method: "DELETE" });
      if (res.ok) toast.success("Photo deleted.");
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
          <h1 className="font-display text-h2 text-green-900">Gallery</h1>
          <p className="mt-1 text-body-sm text-neutral-600">
            These figures appear on the public Gallery page — changes here update it immediately, no rebuild needed.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {uploading ? `Uploading ${uploadProgress?.done ?? 0}/${uploadProgress?.total ?? 0}…` : "Upload photos"}
        </Button>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={onPickFiles} className="hidden" />
      </div>

      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-4 text-body-sm text-error">{error}</div> : null}
      {items === null && !error ? (
        <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-body-sm text-neutral-500">Loading…</div>
      ) : null}
      {items && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-8 text-center text-body-sm text-neutral-500">
          No photos yet. Upload some to get started.
        </div>
      ) : null}

      {items && items.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item._id} className="flex flex-col gap-2 rounded-xl border border-neutral-200 bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image.url.startsWith("http") ? item.image.url : `${ASSET_BASE}${item.image.url}`}
                alt={item.image.alt}
                className="aspect-square w-full rounded-md object-cover"
              />
              {editingCaption === item._id ? (
                <div className="flex gap-1">
                  <input
                    autoFocus
                    value={captionDraft}
                    onChange={(e) => setCaptionDraft(e.target.value)}
                    placeholder="Caption"
                    className="w-full rounded-sm border border-neutral-200 px-2 py-1 text-caption"
                  />
                  <button type="button" onClick={() => saveCaption(item)} className="text-caption text-green-700">
                    Save
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCaption(item._id);
                    setCaptionDraft(item.caption ?? "");
                  }}
                  className="truncate text-left text-caption text-neutral-500 hover:text-charcoal"
                >
                  {item.caption || "Add caption…"}
                </button>
              )}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => togglePublished(item)}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption font-semibold uppercase ${item.published ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"}`}
                >
                  {item.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  {item.published ? "Shown" : "Hidden"}
                </button>
                <button type="button" onClick={() => setToDelete(item)} className="rounded p-1 text-error hover:bg-error/5" aria-label="Delete photo">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this photo?"
        body="It will be removed from the public Gallery page immediately."
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
        busy={deleting}
      />
    </div>
  );
}
