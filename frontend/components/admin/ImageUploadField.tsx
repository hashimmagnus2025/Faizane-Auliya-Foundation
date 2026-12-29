"use client";

import { useRef, useState } from "react";
import { UploadCloud, X, Loader2 } from "lucide-react";

export type UploadedImage = { url: string; filename: string; width?: number; height?: number };

const ASSET_BASE = process.env.NEXT_PUBLIC_BACKEND_ASSET_URL ?? "";

function previewSrc(image: UploadedImage | null): string | null {
  if (!image) return null;
  if (image.url.startsWith("http")) return image.url;
  return `${ASSET_BASE}${image.url}`;
}

/**
 * Shared upload control: picks a file, uploads it via the same-origin BFF
 * proxy (never talks to the backend directly), shows a preview + progress,
 * and lets the admin clear/replace it. The parent form owns the actual
 * `UploadedImage | null` value — this component only ever calls `onChange`.
 */
export function ImageUploadField({
  module,
  label,
  value,
  onChange,
}: {
  module: "team" | "gallery" | "activities" | "pages" | "testimonials" | "schemes" | "press-releases" | "settings";
  label: string;
  value: UploadedImage | null;
  onChange: (image: UploadedImage | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const res = await fetch(`/api/admin/uploads/${module}`, { method: "POST", body: form });
      const body = await res.json();
      if (!res.ok) {
        setError(body?.error?.message ?? "Upload failed.");
        return;
      }
      onChange({ url: body.data.url, filename: body.data.filename, width: body.data.width, height: body.data.height });
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onRemove = async () => {
    if (value) {
      try {
        const res = await fetch(`/api/admin/uploads/${module}/${encodeURIComponent(value.filename)}`, { method: "DELETE" });
        if (!res.ok && res.status !== 409) {
          const body = await res.json();
          setError(body?.error?.message ?? "Could not remove the image.");
          return;
        }
      } catch {
        setError("Unable to reach the server. Please try again.");
        return;
      }
    }
    onChange(null);
  };

  const src = previewSrc(value);

  return (
    <div className="flex flex-col gap-2">
      <label className="text-label uppercase text-neutral-600">{label}</label>
      <div className="flex items-center gap-4">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border border-dashed border-neutral-300 bg-neutral-100">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" className="h-full w-full object-cover" />
          ) : (
            <UploadCloud className="h-6 w-6 text-neutral-400" strokeWidth={1.5} />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-md border border-neutral-200 bg-white px-3 py-2 text-body-sm font-medium text-charcoal hover:bg-neutral-100 disabled:opacity-60"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
              {uploading ? "Uploading…" : value ? "Replace image" : "Upload image"}
            </button>
            {value ? (
              <button
                type="button"
                onClick={onRemove}
                className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-3 py-2 text-body-sm text-error hover:bg-error/5"
              >
                <X className="h-4 w-4" />
                Remove
              </button>
            ) : null}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onPick}
            className="hidden"
          />
          {error ? <p className="text-caption text-error">{error}</p> : null}
          <p className="text-caption text-neutral-500">JPG, PNG or WebP, up to 5 MB.</p>
        </div>
      </div>
    </div>
  );
}
