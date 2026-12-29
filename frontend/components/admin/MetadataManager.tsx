"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ImageUploadField, type UploadedImage } from "@/components/admin/ImageUploadField";

const PAGES = [
  { slug: "home", label: "Home" },
  { slug: "about", label: "About" },
  { slug: "activities", label: "Activities" },
  { slug: "team", label: "Team" },
  { slug: "gallery", label: "Gallery" },
  { slug: "donate", label: "Donate" },
  { slug: "testimonials", label: "Testimonials" },
  { slug: "contact", label: "Contact" },
] as const;

type PageSlug = (typeof PAGES)[number]["slug"];
type SeoForm = { title: string; description: string; ogImage: UploadedImage | null };
const EMPTY: SeoForm = { title: "", description: "", ogImage: null };

export function MetadataManager() {
  const [selected, setSelected] = useState<PageSlug>("home");
  const [form, setForm] = useState<SeoForm>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setSuccess(false);
    fetch(`/api/admin/pages/${selected}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body?.error?.message ?? "Failed to load metadata.");
        if (active) {
          const seo = body?.data?.seo ?? {};
          setForm({ title: seo.title ?? "", description: seo.description ?? "", ogImage: seo.ogImage ?? null });
        }
      })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e.message : "Failed to load metadata.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selected]);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch(`/api/admin/pages/${selected}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seo: {
            title: form.title.trim() || null,
            description: form.description.trim() || null,
            ogImage: form.ogImage,
          },
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        const message = body?.error?.message ?? "Save failed.";
        setError(message);
        toast.error(message);
        return;
      }
      setSuccess(true);
      toast.success("SEO metadata updated.");
    } catch {
      const message = "Unable to reach the server. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full rounded-sm border border-neutral-200 px-3 py-2 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none";

  return (
    <form onSubmit={onSave} className="flex max-w-5xl flex-col gap-6 pb-16">
      <div>
        <h1 className="font-display text-h2 text-green-900">SEO Metadata</h1>
        <p className="mt-1 text-body-sm text-neutral-600">Set page-specific title, description and social preview image. Blank text fields retain each page’s existing defaults.</p>
      </div>
      <div className="max-w-sm">
        <label htmlFor="seo-page" className="text-label uppercase text-neutral-600">Page</label>
        <select id="seo-page" value={selected} onChange={(e) => setSelected(e.target.value as PageSlug)} className={`${inputCls} mt-1`}>
          {PAGES.map((page) => <option key={page.slug} value={page.slug}>{page.label}</option>)}
        </select>
      </div>
      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">{error}</div> : null}
      {success ? <div className="rounded-md border border-green-200 bg-green-50 p-3 text-body-sm text-green-800">Saved. The page metadata will update on the next request.</div> : null}
      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        {loading ? <p className="text-body-sm text-neutral-500">Loading…</p> : (
          <>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="seo-title" className="text-label uppercase text-neutral-600">Meta title</label>
              <input id="seo-title" maxLength={70} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="seo-description" className="text-label uppercase text-neutral-600">Meta description</label>
              <textarea id="seo-description" rows={3} maxLength={320} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
            </div>
            <ImageUploadField module="pages" label="Open Graph image (optional)" value={form.ogImage} onChange={(ogImage) => setForm({ ...form, ogImage })} />
          </>
        )}
      </section>
      <div className="flex justify-end">
        <Button type="submit" variant="primary" disabled={saving || loading}>{saving ? "Saving…" : "Save metadata"}</Button>
      </div>
    </form>
  );
}
