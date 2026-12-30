"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ImageUploadField, type UploadedImage } from "@/components/admin/ImageUploadField";
import { socials as verifiedSocials } from "@/content/site";

type SocialLink = { label: string; href: string; icon: string };

type FormState = {
  phone: string;
  phoneHref: string;
  email: string;
  address: string;
  hours: string;
  mapEmbedUrl: string;
  socials: SocialLink[];
  companyName: string;
  logo: UploadedImage | null;
  whatsappApiUrl: string;
  whatsappApiKey: string;
  whatsappEnabled: boolean;
};

const DEFAULT_SOCIALS = verifiedSocials.map((item) => ({ ...item }));
const EMPTY: FormState = {
  phone: "",
  phoneHref: "",
  email: "",
  address: "",
  hours: "",
  mapEmbedUrl: "",
  socials: DEFAULT_SOCIALS,
  companyName: "",
  logo: null,
  whatsappApiUrl: "",
  whatsappApiKey: "",
  whatsappEnabled: false,
};

export function ContactInfoManager() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/settings");
        const body = await res.json();
        const c = body?.data?.contact ?? {};
        const g = body?.data?.general ?? {};
        const w = body?.data?.whatsapp ?? {};
        setForm({
          phone: c.phone ?? "",
          phoneHref: c.phoneHref ?? "",
          email: c.email ?? "",
          address: c.address ?? "",
          hours: c.hours ?? "",
          mapEmbedUrl: c.mapEmbedUrl ?? "",
          socials: body?.data?.socials ?? DEFAULT_SOCIALS,
          companyName: g.companyName ?? "",
          logo: g.logo?.url ? { url: g.logo.url, filename: g.logo.filename } : null,
          whatsappApiUrl: w.apiUrl ?? "",
          whatsappApiKey: w.apiKey ?? "",
          whatsappEnabled: w.enabled ?? false,
        });
      } catch {
        setError("Failed to load current settings.");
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
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: {
            phone: form.phone || null,
            phoneHref: form.phoneHref || null,
            email: form.email || null,
            address: form.address || null,
            hours: form.hours || null,
            mapEmbedUrl: form.mapEmbedUrl || null,
          },
          socials: form.socials
            .filter((social) => social.label.trim() && social.href.trim())
            .map((social) => ({ ...social, label: social.label.trim(), href: social.href.trim() })),
          general: {
            companyName: form.companyName || null,
            logo: form.logo,
          },
          whatsapp: {
            apiUrl: form.whatsappApiUrl || null,
            apiKey: form.whatsappApiKey || null,
            enabled: form.whatsappEnabled,
          },
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        const details = body?.error?.details as Record<string, string> | undefined;
        const message = details
          ? Object.entries(details).map(([field, msg]) => `${field}: ${msg}`).join(" · ")
          : body?.error?.message ?? "Save failed.";
        setError(message);
        toast.error(message);
        return;
      }
      setSuccess(true);
      toast.success("Settings saved.");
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
    <form onSubmit={onSave} className="flex max-w-5xl flex-col gap-6 pb-16">
      <div>
        <h1 className="font-display text-h2 text-green-900">General Settings</h1>
        <p className="mt-1 text-body-sm text-neutral-600">
          Site identity, contact details, and WhatsApp notifications.
        </p>
      </div>

      {error ? <div className="rounded-md border border-error/30 bg-error/5 p-3 text-body-sm text-error">{error}</div> : null}
      {success ? <div className="rounded-md border border-green-200 bg-green-50 p-3 text-body-sm text-green-800">Saved. The public site will reflect this immediately.</div> : null}

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <div>
          <h2 className="font-display text-h4 text-green-900">Branding</h2>
          <p className="mt-1 text-body-sm text-neutral-600">Shown in the site header, footer, and structured data.</p>
        </div>
        <ImageUploadField module="settings" label="Logo" value={form.logo} onChange={(logo) => setForm({ ...form, logo })} />
        <div className="flex flex-col gap-1.5 sm:max-w-sm">
          <label className="text-label uppercase text-neutral-600">Company name</label>
          <input className={inputCls} value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} placeholder="Faizane Auliya Foundation" />
        </div>
      </section>

      <div className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <div>
          <h2 className="font-display text-h4 text-green-900">Contact information</h2>
          <p className="mt-1 text-body-sm text-neutral-600">
            Shown on the Contact page. Leave Office Hours blank until the foundation confirms them — it will display
            as &ldquo;to be confirmed&rdquo; rather than a guess.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-label uppercase text-neutral-600">Phone (display)</label>
            <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="098818 62777" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label uppercase text-neutral-600">Phone (tel: link)</label>
            <input className={inputCls} value={form.phoneHref} onChange={(e) => setForm({ ...form, phoneHref: e.target.value })} placeholder="tel:+919881862777" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label uppercase text-neutral-600">Email</label>
            <input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label uppercase text-neutral-600">Office hours (optional)</label>
            <input className={inputCls} value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} placeholder="Leave blank if not yet confirmed" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-label uppercase text-neutral-600">Address</label>
          <textarea rows={2} className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-label uppercase text-neutral-600">Google Maps embed URL (optional)</label>
          <input
            className={inputCls}
            value={form.mapEmbedUrl}
            onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
            placeholder="https://www.google.com/maps/embed?pb=…"
          />
          <p className="text-caption text-neutral-500">
            From Google Maps: Share → Embed a map → copy only the <code>src</code>
            URL inside the iframe code. Leave blank to show the &ldquo;View on
            Google Maps&rdquo; link instead.
          </p>
        </div>
      </div>

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <div>
          <h2 className="font-display text-h4 text-green-900">Social links</h2>
          <p className="mt-1 text-body-sm text-neutral-600">Use official HTTPS profiles only. Incomplete rows are omitted when saved.</p>
        </div>
        {form.socials.map((social, index) => (
          <div key={`${social.icon}-${index}`} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
            <input aria-label="Social profile label" className={inputCls} value={social.label} onChange={(e) => {
              const socials = [...form.socials];
              socials[index] = { ...social, label: e.target.value };
              setForm({ ...form, socials });
            }} placeholder="Profile name" />
            <input aria-label="Social profile URL" type="url" className={inputCls} value={social.href} onChange={(e) => {
              const socials = [...form.socials];
              socials[index] = { ...social, href: e.target.value };
              setForm({ ...form, socials });
            }} placeholder="https://…" />
            <button type="button" onClick={() => setForm({ ...form, socials: form.socials.filter((_, i) => i !== index) })} className="rounded-md p-2 text-error hover:bg-error/5" aria-label={`Remove ${social.label || "social"} link`}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, socials: [...form.socials, { label: "", href: "", icon: "facebook" }] })}>
          <Plus className="h-4 w-4" />
          Add social link
        </Button>
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-h4 text-green-900">WhatsApp notifications</h2>
            <p className="mt-1 text-body-sm text-neutral-600">
              When off, no WhatsApp messages are sent regardless of the API key/URL below.
            </p>
          </div>
          <label className="inline-flex shrink-0 cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={form.whatsappEnabled}
              onChange={(e) => setForm({ ...form, whatsappEnabled: e.target.checked })}
              className="h-5 w-9 cursor-pointer appearance-none rounded-full bg-neutral-300 transition-colors checked:bg-green-700 relative before:absolute before:left-0.5 before:top-0.5 before:h-4 before:w-4 before:rounded-full before:bg-white before:transition-transform checked:before:translate-x-4"
            />
            <span className="text-body-sm font-medium text-charcoal">{form.whatsappEnabled ? "On" : "Off"}</span>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-label uppercase text-neutral-600">API URL</label>
            <input className={inputCls} value={form.whatsappApiUrl} onChange={(e) => setForm({ ...form, whatsappApiUrl: e.target.value })} placeholder="http://whatsappnew.bestsms.co.in/wapp/v2/api/send" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-label uppercase text-neutral-600">API key</label>
            <input className={inputCls} value={form.whatsappApiKey} onChange={(e) => setForm({ ...form, whatsappApiKey: e.target.value })} placeholder="fa6dfd2e20c240a29752e9ccc124e6ff" />
          </div>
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
