"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ImageUploadField, type UploadedImage } from "@/components/admin/ImageUploadField";

type IconItem = { icon: string; title: string; body: string };

type FormState = {
  heroOverline: string;
  heroTitle: string;
  heroLede: string;
  storyParagraphs: string[];
  storyImage: UploadedImage | null;
  focusAreas: IconItem[];
  values: IconItem[];
  seoTitle: string;
  seoDescription: string;
};

const EMPTY: FormState = {
  heroOverline: "About the foundation",
  heroTitle: "Service, education and dignity — rooted in Nashik.",
  heroLede: "Faizane Auliya Foundation works alongside vulnerable families, helping them access education, healthcare, and the welfare support they deserve.",
  storyParagraphs: ["", "", ""],
  storyImage: null,
  focusAreas: [
    { icon: "GraduationCap", title: "", body: "" },
    { icon: "Stethoscope", title: "", body: "" },
    { icon: "HeartHandshake", title: "", body: "" },
  ],
  values: [
    { icon: "Shield", title: "", body: "" },
    { icon: "Users", title: "", body: "" },
    { icon: "Sparkles", title: "", body: "" },
  ],
  seoTitle: "",
  seoDescription: "",
};

export function AboutPageManager() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/pages/about");
        const body = await res.json();
        const s = body?.data?.sections ?? {};
        const seo = body?.data?.seo ?? {};
        setForm({
          heroOverline: s.heroOverline ?? EMPTY.heroOverline,
          heroTitle: s.heroTitle ?? EMPTY.heroTitle,
          heroLede: s.heroLede ?? EMPTY.heroLede,
          storyParagraphs: s.storyParagraphs?.length ? s.storyParagraphs : EMPTY.storyParagraphs,
          storyImage: s.storyImage ?? EMPTY.storyImage,
          focusAreas: s.focusAreas?.length ? s.focusAreas : EMPTY.focusAreas,
          values: s.values?.length ? s.values : EMPTY.values,
          seoTitle: seo.title ?? "",
          seoDescription: seo.description ?? "",
        });
      } catch {
        setError("Failed to load current content.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const res = await fetch("/api/admin/pages/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sections: {
            heroOverline: form.heroOverline,
            heroTitle: form.heroTitle,
            heroLede: form.heroLede,
            storyParagraphs: form.storyParagraphs,
            storyImage: form.storyImage,
            focusAreas: form.focusAreas,
            values: form.values,
          },
          seo: { title: form.seoTitle || null, description: form.seoDescription || null },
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
      toast.success("About page updated.");
    } catch {
      const message = "Unable to reach the server. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-body-sm text-neutral-500">Loading…</div>;
  }

  const inputCls = "w-full rounded-sm border border-neutral-200 px-3 py-2 text-body-sm focus-visible:border-gold-500 focus-visible:outline-none";

  return (
    <form onSubmit={onSave} className="flex max-w-5xl flex-col gap-8 pb-16">
      <div>
        <h1 className="font-display text-h2 text-green-900">About Page</h1>
        <p className="mt-1 text-body-sm text-neutral-600">Edit the story, focus areas and values shown on the About page.</p>
      </div>

      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">{error}</div> : null}
      {success ? <div className="rounded-md border border-green-200 bg-green-50 p-3 text-body-sm text-green-800">Saved. The public page will reflect this immediately.</div> : null}

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-h4 text-green-900">Page introduction</h2>
        <input aria-label="About page overline" className={inputCls} value={form.heroOverline} onChange={(e) => setForm({ ...form, heroOverline: e.target.value })} />
        <input aria-label="About page title" className={inputCls} value={form.heroTitle} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} />
        <textarea aria-label="About page introduction" rows={3} className={inputCls} value={form.heroLede} onChange={(e) => setForm({ ...form, heroLede: e.target.value })} />
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-h4 text-green-900">Our story</h2>
        {form.storyParagraphs.map((p, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <label className="text-label uppercase text-neutral-600">Paragraph {i + 1}</label>
            <textarea
              rows={3}
              className={inputCls}
              value={p}
              onChange={(e) => {
                const storyParagraphs = [...form.storyParagraphs];
                storyParagraphs[i] = e.target.value;
                setForm({ ...form, storyParagraphs });
              }}
            />
          </div>
        ))}
        <ImageUploadField
          module="pages"
          label="Story photo"
          value={form.storyImage}
          onChange={(storyImage) => setForm({ ...form, storyImage })}
        />
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-h4 text-green-900">Focus areas</h2>
        {form.focusAreas.map((f, i) => (
          <div key={i} className="grid gap-2 rounded-md border border-neutral-100 p-3 sm:grid-cols-[1fr_2fr]">
            <input
              className={inputCls}
              placeholder="Title"
              value={f.title}
              onChange={(e) => {
                const focusAreas = [...form.focusAreas];
                focusAreas[i] = { ...f, title: e.target.value };
                setForm({ ...form, focusAreas });
              }}
            />
            <input
              className={inputCls}
              placeholder="Body"
              value={f.body}
              onChange={(e) => {
                const focusAreas = [...form.focusAreas];
                focusAreas[i] = { ...f, body: e.target.value };
                setForm({ ...form, focusAreas });
              }}
            />
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-h4 text-green-900">Values</h2>
        {form.values.map((v, i) => (
          <div key={i} className="grid gap-2 rounded-md border border-neutral-100 p-3 sm:grid-cols-[1fr_2fr]">
            <input
              className={inputCls}
              placeholder="Title"
              value={v.title}
              onChange={(e) => {
                const values = [...form.values];
                values[i] = { ...v, title: e.target.value };
                setForm({ ...form, values });
              }}
            />
            <input
              className={inputCls}
              placeholder="Body"
              value={v.body}
              onChange={(e) => {
                const values = [...form.values];
                values[i] = { ...v, body: e.target.value };
                setForm({ ...form, values });
              }}
            />
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-h4 text-green-900">SEO</h2>
        <div className="flex flex-col gap-1.5">
          <label className="text-label uppercase text-neutral-600">Meta title</label>
          <input className={inputCls} value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-label uppercase text-neutral-600">Meta description</label>
          <textarea rows={2} className={inputCls} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
