import type { Metadata } from "next";
import { playfair, inter, amiri } from "./fonts";
import { foundation, siteUrl } from "@/content/site";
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

/**
 * Shared shell only — html/body/fonts/skip-link. The public site's
 * AnnouncementBar/Header/Footer/JSON-LD now live in app/(site)/layout.tsx
 * (a route group covering every public page), and app/admin/** has its own
 * separate layout — neither inherits the other's chrome. Previously these
 * lived here directly, which meant /admin/** incorrectly rendered the
 * public nav/footer around the admin panel.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
        {children}
      </body>
    </html>
  );
}
