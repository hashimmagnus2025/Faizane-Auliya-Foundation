import type { Metadata } from "next";
import { pageMetadataFromCms } from "@/lib/seo";
import {
  MapPin,
  Phone,
  Mail,
  Facebook,
  Youtube,
  Linkedin,
  Instagram,
  type LucideIcon,
} from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { ContactForm } from "@/components/sections/ContactForm";
import { getContactSettings } from "@/lib/content-api";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadataFromCms("contact", {
    title: "Contact Us",
    description:
      "Get in touch with Faizane Auliya Foundation in Bharat Nagar, Nashik — by phone, email, or using our contact form.",
    path: "/contact",
  });
}

const socialIcons: Record<string, LucideIcon> = {
  facebook: Facebook,
  youtube: Youtube,
  linkedin: Linkedin,
  instagram: Instagram,
};

export default async function ContactPage() {
  const contact = await getContactSettings();
  return (
    <>
      <PageHero
        overline="Get in touch"
        title="We'd love to hear from you."
        lede="Questions, partnerships, volunteering, or help with a government scheme — reach out and our team will respond."
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
      />

      <Section tone="canvas">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Details */}
            <div className="lg:col-span-5">
              <Reveal>
                <h2 className="text-h3 text-green-900">Reach the foundation</h2>
                <p className="mt-3 max-w-measure text-body text-neutral-600">
                  We&rsquo;re based in Bharat Nagar, Nashik and welcome visitors,
                  volunteers and supporters alike.
                </p>
              </Reveal>

              <div className="mt-8 flex flex-col gap-4">
                <Reveal>
                  <ContactRow icon={MapPin} label="Address">
                    {contact.address}
                  </ContactRow>
                </Reveal>
                <Reveal delay={0.06}>
                  <ContactRow icon={Phone} label="Phone" href={contact.phoneHref}>
                    {contact.phone}
                  </ContactRow>
                </Reveal>
                <Reveal delay={0.12}>
                  <ContactRow icon={Mail} label="Email" href={contact.email ? `mailto:${contact.email}` : undefined}>
                    {contact.email}
                  </ContactRow>
                </Reveal>
              </div>

              <Reveal delay={0.18}>
                <div className="mt-8">
                  <p className="text-label uppercase text-neutral-600">Follow us</p>
                  <div className="mt-3 flex gap-2">
                    {contact.socials.map((s) => {
                      const Icon = socialIcons[s.icon];
                      return (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={s.label}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200 bg-neutral-100 text-green-700 transition-colors hover:border-gold-300 hover:text-gold-700"
                        >
                          {Icon ? <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} /> : null}
                        </a>
                      );
                    })}
                  </div>
                </div>
              </Reveal>

              {/* Office hours — honestly marked as unverified */}
              <Reveal delay={0.24}>
                <p className="mt-8 text-caption text-neutral-500">
                  Office visiting hours will be listed here once confirmed by the
                  foundation.
                </p>
              </Reveal>
            </div>

            {/* Form */}
            <div className="lg:col-span-7">
              <Reveal>
                <div className="rounded-xl border border-neutral-200 bg-neutral-100 p-7 shadow-sm md:p-10">
                  <h2 className="text-h3 text-green-900">Send us a message</h2>
                  <p className="mt-2 text-body-sm text-neutral-600">
                    Fields marked <span className="text-gold-600">*</span> are
                    required.
                  </p>
                  <div className="mt-7">
                    <ContactForm />
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </Section>

      {/* Location — embeds the foundation's confirmed Google Maps pin when
          an admin has set one (General Settings); otherwise falls back to a
          Maps search link built from the verified address only. */}
      <Section tone="surface" spacing="tight">
        <Container>
          {contact.mapEmbedUrl ? (
            <Reveal>
              <div className="overflow-hidden rounded-xl border border-neutral-200 shadow-sm">
                <iframe
                  src={contact.mapEmbedUrl}
                  width="100%"
                  height="450"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  title="Faizane Auliya Foundation — location map"
                  className="block"
                />
              </div>
            </Reveal>
          ) : (
            <Reveal>
              <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-neutral-200 bg-ivory px-6 py-16 text-center shadow-sm">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-green-700 text-gold-400">
                  <MapPin className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                </span>
                <h3 className="font-display text-h4 text-green-900">
                  Find us in Bharat Nagar, Nashik
                </h3>
                <p className="max-w-md text-body-sm text-neutral-600">
                  {contact.address}
                </p>
                <ButtonLink
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    contact.address,
                  )}`}
                  external
                  variant="outline"
                >
                  <MapPin className="h-4 w-4" strokeWidth={1.75} />
                  View on Google Maps
                </ButtonLink>
              </div>
            </Reveal>
          )}
        </Container>
      </Section>
    </>
  );
}

function ContactRow({
  icon: Icon,
  label,
  href,
  children,
}: {
  icon: LucideIcon;
  label: string;
  href?: string;
  children: React.ReactNode;
}) {
  const content = (
    <div className="flex items-start gap-4">
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-green-700 text-gold-400">
        <Icon className="h-5 w-5" strokeWidth={1.75} />
      </span>
      <span className="flex flex-col">
        <span className="text-label uppercase text-neutral-500">{label}</span>
        <span className="text-body text-charcoal">{children}</span>
      </span>
    </div>
  );
  return href ? (
    <a href={href} className="block rounded-lg transition-colors hover:text-green-700">
      {content}
    </a>
  ) : (
    content
  );
}
