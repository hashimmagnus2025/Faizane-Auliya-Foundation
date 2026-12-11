import type { Metadata } from "next";
import { pageMetadataFromCms } from "@/lib/seo";
import {
  HandHeart,
  ShieldCheck,
  Landmark,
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
import { DonationForm } from "@/components/sections/DonationForm";
import { donation } from "@/content/site";
import {
  getContactSettings,
  getDonationCategories,
  getDonationTiers,
  getHomePageContent,
} from "@/lib/content-api";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadataFromCms("donate", {
    title: "Donate",
    description:
      "Support Faizane Auliya Foundation. Donations fund education, healthcare and welfare for families in Nashik, processed through the foundation's official donation form.",
    path: "/donate",
  });
}

// Impact framing uses only verified scheme figures (content/impact.ts).
const trust = [
  { icon: ShieldCheck, label: `Registered charity · ${"F-0020260(NSK)"}` },
  { icon: HandHeart, label: "Funds education, healthcare & welfare" },
  { icon: MapPin, label: "Local, accountable, Nashik-based" },
];

export default async function DonatePage() {
  const [donationTiers, donationCategories, contactInfo, home] = await Promise.all([
    getDonationTiers(),
    getDonationCategories(),
    getContactSettings(),
    getHomePageContent(),
  ]);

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
                Donate directly on this page — securely processed by Razorpay.
              </p>
              <ButtonLink href="#donate-form" variant="gold" size="lg" className="mt-5 w-full">
                <HandHeart className="h-5 w-5" strokeWidth={1.75} />
                Donate Now
              </ButtonLink>
            </div>
          </Reveal>
        }
      />

      {/* Razorpay checkout */}
      <Section id="donate-form" tone="canvas">
        <Container>
          <SectionHeading
            overline="Give securely, right here"
            title="Make a donation"
            intro="Choose a suggested amount or enter your own. Your payment is processed by Razorpay and confirmed by our server before it's recorded as received."
          />
          <div className="mx-auto mt-10 max-w-xl rounded-xl border border-neutral-200 bg-ivory p-7 shadow-sm md:p-10">
            <DonationForm tiers={donationTiers} categories={donationCategories} />
          </div>
        </Container>
      </Section>

      {/* What your donation makes possible */}
      <Section tone="canvas">
        <Container>
          <SectionHeading
            overline="Where it goes"
            title="What your donation makes possible"
            intro="These examples are drawn from real government-scheme support amounts the foundation works with."
          />
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {home.donateCtaExamples.map((t, i) => (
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
            overline="Reference only"
            title="Bank transfer details"
          />
          <div className="mx-auto mt-12 max-w-xl">
            {/* Bank transfer details are informational only. */}
            <Reveal delay={0.16}>
              <div className="flex h-full flex-col gap-4 rounded-xl border border-neutral-200 bg-ivory p-8 shadow-sm">
                <span
                  className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-green-700 text-gold-400"
                >
                  <Landmark className="h-6 w-6" strokeWidth={1.75} />
                </span>
                <h3 className="font-display text-h4 text-green-900">
                  Bank transfer
                </h3>
                <p className="text-body-sm text-neutral-600">
                  Bank details are displayed for reference only. Transfers are
                  not processed or automatically confirmed on this page.
                </p>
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
                    {contactInfo.phone ? <a
                      href={contactInfo.phoneHref || undefined}
                      className="inline-flex items-center gap-3 text-ivory hover:text-gold-400"
                    >
                      <Phone className="h-4 w-4 text-gold-400" strokeWidth={1.75} />
                      {contactInfo.phone}
                    </a> : null}
                    {contactInfo.email ? <a
                      href={`mailto:${contactInfo.email}`}
                      className="inline-flex items-center gap-3 text-ivory hover:text-gold-400"
                    >
                      <Mail className="h-4 w-4 text-gold-400" strokeWidth={1.75} />
                      {contactInfo.email}
                    </a> : null}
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
