import Link from "next/link";
import {
  Facebook,
  Youtube,
  Linkedin,
  Instagram,
  MapPin,
  Phone,
  Mail,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { GirihTexture } from "@/components/brand/GirihTexture";
import { foundation, navLinks } from "@/content/site";
import { getActivities, getContactSettings, getGeneralSettings } from "@/lib/content-api";

const socialIcons: Record<string, LucideIcon> = {
  facebook: Facebook,
  youtube: Youtube,
  linkedin: Linkedin,
  instagram: Instagram,
};

export async function Footer() {
  const [contactInfo, activities, general] = await Promise.all([
    getContactSettings(),
    getActivities(),
    getGeneralSettings(),
  ]);
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-green-800 text-ivory">
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 text-gold-400 opacity-[0.06]">
        <GirihTexture className="h-full w-full" />
      </div>
      <div className="h-px w-full bg-gradient-to-r from-transparent via-gold-400/40 to-transparent" />

      <div className="relative mx-auto max-w-content px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand */}
          <div className="flex flex-col gap-5">
            <Logo variant="light" src={general.logoUrl} alt={`${general.companyName} logo`} />
            <p className="max-w-xs text-body-sm text-green-100">
              {foundation.description}
            </p>
            <p className="text-caption text-gold-400">
              Registered charity · {foundation.registrationNo}
            </p>
          </div>

          {/* Explore */}
          <nav aria-label="Footer navigation" className="flex flex-col gap-3">
            <h3 className="mb-1 text-overline font-semibold uppercase tracking-[0.18em] text-gold-400">
              Explore
            </h3>
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="w-fit text-body-sm text-green-100 transition-colors hover:text-ivory"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Programs */}
          <nav aria-label="Programs" className="flex flex-col gap-3">
            <h3 className="mb-1 text-overline font-semibold uppercase tracking-[0.18em] text-gold-400">
              Our Work
            </h3>
            {activities.map((a) => (
              <Link
                key={a.slug}
                href={`/activities#${a.slug}`}
                className="w-fit text-body-sm text-green-100 transition-colors hover:text-ivory"
              >
                {a.title}
              </Link>
            ))}
          </nav>

          {/* Contact */}
          <div className="flex flex-col gap-4">
            <h3 className="text-overline font-semibold uppercase tracking-[0.18em] text-gold-400">
              Reach Us
            </h3>
            <address className="flex flex-col gap-3 not-italic text-body-sm text-green-100">
              {contactInfo.address ? <span className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" strokeWidth={1.75} />
                {contactInfo.address}
              </span> : null}
              {contactInfo.phone ? <a href={contactInfo.phoneHref || undefined} className="flex items-center gap-3 hover:text-ivory">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" strokeWidth={1.75} />
                {contactInfo.phone}
              </a> : null}
              {contactInfo.email ? <a href={`mailto:${contactInfo.email}`} className="flex items-center gap-3 hover:text-ivory">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" strokeWidth={1.75} />
                {contactInfo.email}
              </a> : null}
            </address>
            <div className="flex gap-2 pt-1">
              {contactInfo.socials.map((s) => {
                const Icon = socialIcons[s.icon];
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-green-600 text-green-100 transition-colors hover:border-gold-400 hover:text-gold-400"
                  >
                    {Icon ? <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} /> : null}
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-green-600 pt-6 text-caption text-green-100 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {general.companyName}. All rights reserved.
          </p>
          <p className="text-green-100/70">
            {foundation.city}, {foundation.state} · Reg. {foundation.registrationNo}
          </p>
        </div>
      </div>
    </footer>
  );
}
