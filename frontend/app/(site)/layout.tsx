import { foundation, siteUrl } from "@/content/site";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SplashLoader } from "@/components/motion/SplashLoader";
import { getContactSettings, getGeneralSettings } from "@/lib/content-api";
import { serializeJsonLd } from "@/lib/json-ld";

/**
 * Public-site chrome — the route group (site) covers every public page
 * (Home, About, Activities, Team, Gallery, Testimonials, Donate, Contact).
 * Deliberately NOT a parent of app/admin/**, which is a sibling tree with
 * its own layout — this is what keeps the public nav/footer from leaking
 * into the admin panel while every public page keeps full server-side
 * rendering (same as before this route group existed).
 */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [contact, general] = await Promise.all([getContactSettings(), getGeneralSettings()]);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NGO",
        "@id": `${siteUrl}/#organization`,
        name: general.companyName,
        alternateName: foundation.shortName,
        url: siteUrl,
        foundingDate: foundation.registeredYear,
        description: foundation.description,
        areaServed: "Nashik, Maharashtra, India",
        ...(contact.address
          ? {
              address: {
                "@type": "PostalAddress",
                streetAddress: contact.address,
                addressLocality: "Nashik",
                addressRegion: "Maharashtra",
                postalCode: "422006",
                addressCountry: "IN",
              },
            }
          : {}),
        email: contact.email || undefined,
        telephone: contact.phoneHref?.replace(/^tel:/, "") || undefined,
        sameAs: contact.socials.map((s) => s.href),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: general.companyName,
        inLanguage: "en-IN",
        publisher: { "@id": `${siteUrl}/#organization` },
      },
    ],
  };
  const serializedJsonLd = serializeJsonLd(jsonLd);

  return (
    <>
      <SplashLoader logoUrl={general.logoUrl} companyName={general.companyName} />
      <AnnouncementBar />
      <Header logoUrl={general.logoUrl} companyName={general.companyName} />
      <main id="main" className="overflow-x-clip">
        {children}
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializedJsonLd }}
      />
    </>
  );
}
