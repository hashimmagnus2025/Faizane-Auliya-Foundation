import type { Metadata } from "next";
import Image from "next/image";
import { pageMetadata } from "@/lib/seo";
import {
  ArrowUpRight,
  HandHeart,
  ShieldCheck,
  QrCode,
  Landmark,
  Smartphone,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/ui/Section";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { GirihTexture } from "@/components/brand/GirihTexture";
import { CopyButton } from "@/components/ui/CopyButton";
import { donation, contact } from "@/content/site";

export const metadata: Metadata = pageMetadata({
  title: "Donate",
  description:
    "Support Faizane Auliya Foundation. Donations fund education, healthcare and welfare for families in Nashik, processed through the foundation's official donation form.",
  path: "/donate",
});

// Impact framing uses only verified scheme figures (content/impact.ts).
const tiers = [
  { amount: "₹2,200", note: "supports a child for a month via Bal Sangopan Yojana" },
  { amount: "₹3,000", note: "funds a senior citizen's Vayashree Yojana grant" },
  { amount: "₹5,000+", note: "helps keep students in school through monetary support" },
];

const trust = [
  { icon: ShieldCheck, label: `Registered charity · ${"F-0020260(NSK)"}` },
  { icon: HandHeart, label: "Funds education, healthcare & welfare" },
  { icon: MapPin, label: "Local, accountable, Nashik-based" },
];

export default function DonatePage() {
  return (
    <>
      <PageHero
        tone="inverse"
        overline="Your support"
        title="Give once. Change a family's year."
        lede="Every contribution goes directly into the foundation's work with vulnerable families across Nashik — education, healthcare and essential welfare."
        crumbs={[{ label: "Home", href: "/" }, { label: "Donate" }]}
        aside={
          <Reveal>
            <div className="rounded-xl border border-green-600 bg-green-800/60 p-6">
              <p className="text-caption uppercase tracking-[0.16em] text-gold-400">
                Donate securely
              </p>
              <p className="mt-3 text-body text-green-100">
                Contributions are processed through the foundation&rsquo;s
                official donation form.
              </p>
              <ButtonLink
                href={donation.externalFormUrl}
                external
                variant="gold"
                size="lg"
                className="mt-5 w-full"
              >
                <HandHeart className="h-5 w-5" strokeWidth={1.75} />
                Donate Now
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
              </ButtonLink>
            </div>
          </Reveal>
        }
      />

      {/* What your donation makes possible */}
      <Section tone="canvas">
        <Container>
          <SectionHeading
            overline="Where it goes"
            title="What your donation makes possible"
            intro="These examples are drawn from real government-scheme support amounts the foundation works with."
          />
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {tiers.map((t, i) => (
              <Reveal key={t.amount} delay={i * 0.08}>
                <div className="flex h-full flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-100 p-8">
                  <span className="font-display text-h2 text-green-800">
                    {t.amount}
                  </span>
                  <div className="h-px w-10 bg-gold-400" />
                  <p className="text-body-sm text-neutral-600">{t.note}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Ways to give */}
      <Section tone="surface">
        <Container>
          <SectionHeading
            overline="Ways to give"
            title="Choose what works for you"
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {/* Online form — verified */}
            <Reveal>
              <div className="flex h-full flex-col gap-4 rounded-xl border border-gold-200 bg-ivory p-8 shadow-sm">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-green-700 text-gold-400">
                  <Smartphone className="h-6 w-6" strokeWidth={1.75} />
                </span>
                <h3 className="font-display text-h4 text-green-900">
                  Online donation form
                </h3>
                <p className="flex-1 text-body-sm text-neutral-600">
                  The quickest way to give. You&rsquo;ll be taken to the
                  foundation&rsquo;s official, secure donation form.
                </p>
                <ButtonLink
                  href={donation.externalFormUrl}
                  external
                  variant="primary"
                >
                  Donate online
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </ButtonLink>
              </div>
            </Reveal>

            {/* UPI / QR — renders verified details when present, else pending */}
            <Reveal delay={0.08}>
              <div
                className={`flex h-full flex-col gap-4 rounded-xl p-8 ${
                  donation.upiId
                    ? "border border-neutral-200 bg-ivory shadow-sm"
                    : "border border-dashed border-neutral-300 bg-ivory"
                }`}
              >
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-md ${
                    donation.upiId
                      ? "bg-green-700 text-gold-400"
                      : "bg-neutral-200 text-neutral-500"
                  }`}
                >
                  <QrCode className="h-6 w-6" strokeWidth={1.75} />
                </span>
                <h3 className="font-display text-h4 text-green-900">UPI &amp; QR</h3>
                {donation.upiId ? (
                  <div className="flex flex-1 flex-col gap-4">
                    {donation.qrImage ? (
                      <Image
                        src={donation.qrImage}
                        alt="UPI QR code for Faizane Auliya Foundation"
                        width={160}
                        height={160}
                        className="rounded-md border border-neutral-200"
                      />
                    ) : null}
                    <div className="flex items-center justify-between gap-3 rounded-md bg-neutral-100 px-4 py-3">
                      <code className="truncate text-body-sm text-charcoal">
                        {donation.upiId}
                      </code>
                      <CopyButton value={donation.upiId} label="Copy UPI ID" />
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="flex-1 text-body-sm text-neutral-600">
                      A verified UPI ID and QR code will be published here once
                      confirmed by the foundation. We don&rsquo;t display
                      unverified payment details.
                    </p>
                    <span className="inline-flex w-fit items-center rounded-full bg-gold-50 px-3 py-1 text-caption font-semibold uppercase tracking-[0.08em] text-gold-700">
                      Pending verification
                    </span>
                  </>
                )}
              </div>
            </Reveal>

            {/* Bank transfer — renders verified details when present, else pending */}
            <Reveal delay={0.16}>
              <div
                className={`flex h-full flex-col gap-4 rounded-xl p-8 ${
                  donation.bankDetails
                    ? "border border-neutral-200 bg-ivory shadow-sm"
                    : "border border-dashed border-neutral-300 bg-ivory"
                }`}
              >
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-md ${
                    donation.bankDetails
                      ? "bg-green-700 text-gold-400"
                      : "bg-neutral-200 text-neutral-500"
                  }`}
                >
                  <Landmark className="h-6 w-6" strokeWidth={1.75} />
                </span>
                <h3 className="font-display text-h4 text-green-900">
                  Bank transfer
                </h3>
                {donation.bankDetails ? (
                  <dl className="flex flex-1 flex-col gap-2 text-body-sm">
                    {[
                      ["Account name", donation.bankDetails.accountName],
                      ["Account number", donation.bankDetails.accountNumber],
                      ["IFSC", donation.bankDetails.ifsc],
                      ["Bank", donation.bankDetails.bank],
                    ].map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-center justify-between gap-3 border-b border-neutral-200 py-2 last:border-0"
                      >
                        <div className="min-w-0">
                          <dt className="text-caption uppercase tracking-[0.1em] text-neutral-500">
                            {k}
                          </dt>
                          <dd className="truncate text-charcoal">{v}</dd>
                        </div>
                        <CopyButton value={v} label="Copy" />
                      </div>
                    ))}
                  </dl>
                ) : (
                  <>
                    <p className="flex-1 text-body-sm text-neutral-600">
                      Bank account details for direct transfers will be added
                      here once provided and verified by the foundation.
                    </p>
                    <span className="inline-flex w-fit items-center rounded-full bg-gold-50 px-3 py-1 text-caption font-semibold uppercase tracking-[0.08em] text-gold-700">
                      Pending verification
                    </span>
                  </>
                )}
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* Trust + donation questions */}
      <Section tone="inverse" className="overflow-hidden">
        <GirihTexture className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 text-gold-400 opacity-[0.06]" />
        <Container className="relative">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <SectionHeading
                onDark
                overline="Giving with confidence"
                title="Support you can trust"
              />
              <ul className="mt-8 flex flex-col gap-4">
                {trust.map((t, i) => (
                  <li key={i}>
                    <Reveal delay={i * 0.06}>
                      <div className="flex items-center gap-4 text-body text-green-100">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-green-600 text-gold-400">
                          <t.icon className="h-5 w-5" strokeWidth={1.75} />
                        </span>
                        {t.label}
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <Reveal>
                <div className="rounded-xl border border-green-600 bg-green-800/60 p-7">
                  <h3 className="font-display text-h4 !text-ivory">
                    Questions about donating?
                  </h3>
                  <p className="mt-2 text-body-sm text-green-100">
                    We&rsquo;re happy to help with any donation-related query.
                  </p>
                  <div className="mt-5 flex flex-col gap-3 text-body-sm">
                    <a
                      href={contact.phoneHref}
                      className="inline-flex items-center gap-3 text-ivory hover:text-gold-400"
                    >
                      <Phone className="h-4 w-4 text-gold-400" strokeWidth={1.75} />
                      {contact.phone}
                    </a>
                    <a
                      href={`mailto:${contact.email}`}
                      className="inline-flex items-center gap-3 text-ivory hover:text-gold-400"
                    >
                      <Mail className="h-4 w-4 text-gold-400" strokeWidth={1.75} />
                      {contact.email}
                    </a>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
