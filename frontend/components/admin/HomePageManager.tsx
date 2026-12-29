"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ImageUploadField, type UploadedImage } from "@/components/admin/ImageUploadField";

type HeroStat = { value: string | null; label: string };
type TrustPillar = { icon: string; title: string; body: string };
type DonateCtaExample = { amount: string; note: string };

type FormState = {
  heroOverline: string;
  heroHeadingLine1: string;
  heroHeadingPrefix: string;
  heroHeadingHighlight: string;
  heroHeadingLine3: string;
  heroDescription: string;
  heroImage: UploadedImage | null;
  heroStats: HeroStat[];
  introHeading: string;
  introBody: string;
  introImage: UploadedImage | null;
  focusAreas: string[];
  featuredActivityImage: UploadedImage | null;
  trustPillars: TrustPillar[];
  donateCtaHeading: string;
  donateCtaBody: string;
  donateCtaExamples: DonateCtaExample[];
  seoTitle: string;
  seoDescription: string;
};

const ICON_OPTIONS = ["ShieldCheck", "MapPin", "ListChecks", "HeartHandshake"];

const EMPTY: FormState = {
  heroOverline: "",
  heroHeadingLine1: "Dignity, education",
  heroHeadingPrefix: "and",
  heroHeadingHighlight: "real support",
  heroHeadingLine3: "for our community.",
  heroDescription: "",
  heroImage: null,
  heroStats: [
    { value: "", label: "" },
    { value: "", label: "" },
    { value: null, label: "" },
  ],
  introHeading: "",
  introBody: "",
  introImage: null,
  focusAreas: ["", "", ""],
  featuredActivityImage: null,
  trustPillars: ICON_OPTIONS.map((icon) => ({ icon, title: "", body: "" })),
  donateCtaHeading: "Give once. Change a family’s year.",
  donateCtaBody: "Every contribution goes directly into education, healthcare and welfare for families in Nashik. Donations are processed securely through our official donation form.",
  donateCtaExamples: [
    { amount: "₹2,200", note: "supports a child for a month via Bal Sangopan Yojana" },
    { amount: "₹3,000", note: "funds a senior citizen's Vayashree Yojana grant" },
    { amount: "₹5,000+", note: "helps keep more students in school through monetary support" },
  ],
  seoTitle: "",
  seoDescription: "",
};

export function HomePageManager() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/pages/home");
        const body = await res.json();
        const s = body?.data?.sections ?? {};
        const seo = body?.data?.seo ?? {};
        setForm({
          heroOverline: s.heroOverline ?? "",
          heroHeadingLine1: s.heroHeadingLine1 ?? EMPTY.heroHeadingLine1,
          heroHeadingPrefix: s.heroHeadingPrefix ?? EMPTY.heroHeadingPrefix,
          heroHeadingHighlight: s.heroHeadingHighlight ?? EMPTY.heroHeadingHighlight,
          heroHeadingLine3: s.heroHeadingLine3 ?? EMPTY.heroHeadingLine3,
          heroDescription: s.heroDescription ?? "",
          heroImage: s.heroImage ?? null,
          heroStats: s.heroStats?.length ? s.heroStats : EMPTY.heroStats,
          introHeading: s.introHeading ?? "",
          introBody: s.introBody ?? "",
          introImage: s.introImage ?? null,
          focusAreas: s.focusAreas?.length ? s.focusAreas : EMPTY.focusAreas,
          featuredActivityImage: s.featuredActivityImage ?? null,
          trustPillars: s.trustPillars?.length ? s.trustPillars : EMPTY.trustPillars,
          donateCtaHeading: s.donateCtaHeading ?? EMPTY.donateCtaHeading,
          donateCtaBody: s.donateCtaBody ?? EMPTY.donateCtaBody,
          donateCtaExamples: s.donateCtaExamples?.length ? s.donateCtaExamples : EMPTY.donateCtaExamples,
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
      const res = await fetch("/api/admin/pages/home", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sections: {
            heroOverline: form.heroOverline,
            heroHeadingLine1: form.heroHeadingLine1,
            heroHeadingPrefix: form.heroHeadingPrefix,
            heroHeadingHighlight: form.heroHeadingHighlight,
            heroHeadingLine3: form.heroHeadingLine3,
            heroDescription: form.heroDescription,
            heroImage: form.heroImage,
            heroStats: form.heroStats,
            introHeading: form.introHeading,
            introBody: form.introBody,
            introImage: form.introImage,
            focusAreas: form.focusAreas,
            featuredActivityImage: form.featuredActivityImage,
            trustPillars: form.trustPillars,
            donateCtaHeading: form.donateCtaHeading,
            donateCtaBody: form.donateCtaBody,
            donateCtaExamples: form.donateCtaExamples,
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
      toast.success("Home page updated.");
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
        <h1 className="font-display text-h2 text-green-900">Home Page</h1>
        <p className="mt-1 text-body-sm text-neutral-600">Edit the hero, introduction and trust sections of the homepage.</p>
      </div>

      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">{error}</div> : null}
      {success ? <div className="rounded-md border border-green-200 bg-green-50 p-3 text-body-sm text-green-800">Saved. The public page will reflect this immediately.</div> : null}

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-h4 text-green-900">Hero</h2>
        <div className="flex flex-col gap-1.5">
          <label className="text-label uppercase text-neutral-600">Overline</label>
          <input className={inputCls} value={form.heroOverline} onChange={(e) => setForm({ ...form, heroOverline: e.target.value })} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {([
            ["heroHeadingLine1", "Heading line 1"],
            ["heroHeadingPrefix", "Heading line 2 prefix"],
            ["heroHeadingHighlight", "Gold-highlighted text"],
            ["heroHeadingLine3", "Heading line 3"],
          ] as const).map(([field, label]) => (
            <div key={field} className="flex flex-col gap-1.5">
              <label className="text-label uppercase text-neutral-600">{label}</label>
              <input className={inputCls} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-label uppercase text-neutral-600">Description</label>
          <textarea rows={3} className={inputCls} value={form.heroDescription} onChange={(e) => setForm({ ...form, heroDescription: e.target.value })} />
        </div>
        <ImageUploadField module="pages" label="Hero image" value={form.heroImage} onChange={(heroImage) => setForm({ ...form, heroImage })} />
        <div>
          <label className="text-label uppercase text-neutral-600">Stat strip</label>
          <div className="mt-2 flex flex-col gap-2">
            {form.heroStats.map((stat, i) => (
              <div key={i} className="flex gap-2">
                <input
                  placeholder="Value (optional)"
                  className={inputCls}
                  value={stat.value ?? ""}
                  onChange={(e) => {
                    const heroStats = [...form.heroStats];
                    heroStats[i] = { ...stat, value: e.target.value || null };
                    setForm({ ...form, heroStats });
                  }}
                />
                <input
                  placeholder="Label"
                  className={inputCls}
                  value={stat.label}
                  onChange={(e) => {
                    const heroStats = [...form.heroStats];
                    heroStats[i] = { ...stat, label: e.target.value };
                    setForm({ ...form, heroStats });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-h4 text-green-900">Introduction</h2>
        <div className="flex flex-col gap-1.5">
          <label className="text-label uppercase text-neutral-600">Heading</label>
          <input className={inputCls} value={form.introHeading} onChange={(e) => setForm({ ...form, introHeading: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-label uppercase text-neutral-600">Body</label>
          <textarea rows={4} className={inputCls} value={form.introBody} onChange={(e) => setForm({ ...form, introBody: e.target.value })} />
        </div>
        <ImageUploadField module="pages" label="Introduction image" value={form.introImage} onChange={(introImage) => setForm({ ...form, introImage })} />
        <div>
          <label className="text-label uppercase text-neutral-600">Focus areas</label>
          <div className="mt-2 flex flex-col gap-2">
            {form.focusAreas.map((area, i) => (
              <input
                key={i}
                className={inputCls}
                value={area}
                onChange={(e) => {
                  const focusAreas = [...form.focusAreas];
                  focusAreas[i] = e.target.value;
                  setForm({ ...form, focusAreas });
                }}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-h4 text-green-900">Featured activity card image</h2>
        <ImageUploadField module="pages" label="Featured activity image" value={form.featuredActivityImage} onChange={(featuredActivityImage) => setForm({ ...form, featuredActivityImage })} />
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-h4 text-green-900">Trust pillars</h2>
        {form.trustPillars.map((pillar, i) => (
          <div key={i} className="grid gap-2 rounded-md border border-neutral-100 p-3 sm:grid-cols-[1fr_2fr]">
            <input
              className={inputCls}
              placeholder="Title"
              value={pillar.title}
              onChange={(e) => {
                const trustPillars = [...form.trustPillars];
                trustPillars[i] = { ...pillar, title: e.target.value };
                setForm({ ...form, trustPillars });
              }}
            />
            <input
              className={inputCls}
              placeholder="Body"
              value={pillar.body}
              onChange={(e) => {
                const trustPillars = [...form.trustPillars];
                trustPillars[i] = { ...pillar, body: e.target.value };
                setForm({ ...form, trustPillars });
              }}
            />
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-h4 text-green-900">Donation call to action</h2>
        <input aria-label="Donation heading" className={inputCls} value={form.donateCtaHeading} onChange={(e) => setForm({ ...form, donateCtaHeading: e.target.value })} />
        <textarea aria-label="Donation description" rows={3} className={inputCls} value={form.donateCtaBody} onChange={(e) => setForm({ ...form, donateCtaBody: e.target.value })} />
        <p className="text-caption text-neutral-500">Only enter amounts and examples verified by the foundation.</p>
        {form.donateCtaExamples.map((example, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1fr_2fr]">
            <input aria-label={`Donation example ${i + 1} amount`} className={inputCls} value={example.amount} onChange={(e) => {
              const donateCtaExamples = [...form.donateCtaExamples];
              donateCtaExamples[i] = { ...example, amount: e.target.value };
              setForm({ ...form, donateCtaExamples });
            }} />
            <input aria-label={`Donation example ${i + 1} note`} className={inputCls} value={example.note} onChange={(e) => {
              const donateCtaExamples = [...form.donateCtaExamples];
              donateCtaExamples[i] = { ...example, note: e.target.value };
              setForm({ ...form, donateCtaExamples });
            }} />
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
