import type { Metadata } from "next";
import { playfair, inter, amiri } from "./fonts";
import { foundation, contact, socials, siteUrl } from "@/content/site";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${foundation.name} — Welfare & Education in Nashik`,
    template: `%s · ${foundation.shortName}`,
  },
  description:
    "Faizane Auliya Foundation uplifts families in Nashik through education, healthcare, women empowerment, and access to government welfare schemes.",
  applicationName: foundation.name,
  keywords: [
    "Faizane Auliya Foundation",
    "FAF Nashik",
    "NGO in Nashik",
    "charity in Nashik",
    "social welfare foundation Nashik",
    "government schemes assistance",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: foundation.name,
    title: `${foundation.name} — Welfare & Education in Nashik`,
    description:
      "A registered charitable foundation serving vulnerable communities in Nashik since 2020.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${foundation.name} — Welfare & Education in Nashik`,
    description:
      "A registered charitable foundation serving vulnerable communities in Nashik since 2020.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // JSON-LD graph: Organization (NGO) + WebSite. Verified facts only — no
  // ratings, reviews, awards, or unsupported registration claims.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NGO",
        "@id": `${siteUrl}/#organization`,
        name: foundation.name,
        alternateName: foundation.shortName,
        url: siteUrl,
        foundingDate: foundation.registeredYear,
        description: foundation.description,
        areaServed: "Nashik, Maharashtra, India",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Lane No. 2, opposite Sarkar Medical, Bharat Nagar",
          addressLocality: "Nashik",
          addressRegion: "Maharashtra",
          postalCode: "422006",
          addressCountry: "IN",
        },
        email: contact.email,
        telephone: "+91 98818 62777",
        sameAs: socials.map((s) => s.href),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: foundation.name,
        inLanguage: "en-IN",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${inter.variable} ${amiri.variable}`}
    >
      <body>
        {/* Set `js` class before paint so scroll-reveal hide-state only applies
            when JS is available (progressive enhancement, no-flash). */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-green-700 focus:px-4 focus:py-2 focus:text-ivory"
        >
          Skip to content
        </a>
        <AnnouncementBar />
        <Header />
        <main id="main" className="overflow-x-clip">
          {children}
        </main>
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
