/**
 * Server-only data layer for Phase 3 CMS content. Every getter tries the
 * backend API first and falls back to the exact existing static content
 * (content/*.ts) on ANY failure — network error, timeout, non-200, or a
 * malformed response — so a backend outage degrades to "today's behavior",
 * never a blank page. Fallback values are the same verified facts the
 * backend was seeded from, so the two sources agree when both are healthy.
 */
import { activities as staticActivities } from "@/content/activities";
import { team as staticTeam } from "@/content/team";
import { galleryItems as staticGalleryItems } from "@/content/gallery";
import { impactStats as staticImpactStats, schemes as staticSchemes } from "@/content/impact";
import { foundation, contact as staticContact, socials as staticSocials } from "@/content/site";

const BACKEND_INTERNAL_URL = process.env.BACKEND_INTERNAL_URL || "http://localhost:5000";
const BACKEND_ASSET_URL = process.env.NEXT_PUBLIC_BACKEND_ASSET_URL || "http://localhost:5000";
const FETCH_TIMEOUT_MS = 3000;

function assetUrl(path?: string | null): string | null {
  if (!path) return null;
  // Vercel Blob Storage returns absolute URLs already — only relative
  // backend-disk paths ("/uploads/...") need BACKEND_ASSET_URL prepended.
  if (/^https?:\/\//.test(path)) return path;
  return `${BACKEND_ASSET_URL}${path}`;
}

/**
 * `tags` lets an admin mutation call `revalidateTag(tag)` (see the BFF admin
 * proxy routes) to invalidate exactly the cached fetches for that resource —
 * the public page then shows the change on its very next request, with no
 * rebuild/redeploy and without waiting out the 60s safety-net window.
 */
async function safeGet<T>(path: string, tags: string[]): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(`${BACKEND_INTERNAL_URL}${path}`, {
      signal: controller.signal,
      next: { revalidate: 60, tags },
    });
    if (!res.ok) return null;
    const body = await res.json();
    return (body?.data ?? null) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// Activities
// ---------------------------------------------------------------------------
export type ActivityContent = {
  slug: string;
  title: string;
  description: string;
  icon: string;
  imageUrl: string | null;
};

// Matches the per-activity photo mapping that used to be hardcoded directly
// in app/(site)/activities/page.tsx, kept here as the fallback so an outage
// doesn't lose these real, already-shipped local images.
const ACTIVITY_IMAGE_FALLBACK: Record<string, string> = {
  education: "/images/gallery/gallery-final-11.jpeg",
  "charity-donation": "/images/gallery/gallery-final-08.jpeg",
  "women-empowerment": "/images/gallery/gallery-final-16.jpeg",
  healthcare: "/images/gallery/gallery-final-21.jpeg",
  "parent-education": "/images/gallery/gallery-final-18.jpeg",
  "help-orphans": "/images/gallery/gallery-final-14.jpeg",
};

export async function getActivities(): Promise<ActivityContent[]> {
  const data = await safeGet<
    Array<{ slug: string; title: string; description: string; icon: string; image?: { url: string } | null }>
  >("/api/public/activities", ["activities"]);

  if (data !== null) {
    return data.map((a) => ({
      slug: a.slug,
      title: a.title,
      description: a.description,
      icon: a.icon,
      imageUrl: assetUrl(a.image?.url),
    }));
  }

  return staticActivities.map((a) => ({ ...a, imageUrl: ACTIVITY_IMAGE_FALLBACK[a.slug] ?? null }));
}

// ---------------------------------------------------------------------------
// Team
// ---------------------------------------------------------------------------
export type TeamMemberContent = {
  name: string;
  role: string;
  bio: string | null;
  photoUrl: string | null;
  isPresident: boolean;
};

export async function getTeam(): Promise<TeamMemberContent[]> {
  const data = await safeGet<
    Array<{ name: string; role: string; bio: string | null; isPresident: boolean; photo?: { url: string } | null }>
  >("/api/public/team", ["team"]);

  if (data !== null) {
    return data.map((m) => ({
      name: m.name,
      role: m.role,
      bio: m.bio,
      photoUrl: assetUrl(m.photo?.url),
      isPresident: m.isPresident,
    }));
  }

  // Fallback uses the real local photo paths from content/team.ts (not
  // null) — these files ship with the app regardless of backend health, so
  // there's no reason to degrade to a placeholder when real images are
  // already available on disk.
  return staticTeam.map((m, i) => ({ ...m, photoUrl: m.photo, isPresident: i === 0 }));
}

// ---------------------------------------------------------------------------
// Gallery
// ---------------------------------------------------------------------------
const GALLERY_SPANS = ["wide", "square", "tall", "square", "square", "tall"] as const;

export type GalleryItemContent = {
  id: string;
  src: string | null;
  alt: string;
  caption: string | null;
  tone: "green" | "ivory" | "gold";
  span: (typeof GALLERY_SPANS)[number];
};

export async function getGalleryItems(): Promise<GalleryItemContent[]> {
  const data = await safeGet<
    Array<{ _id: string; image: { url: string; alt: string }; caption: string | null; tone: "green" | "ivory" | "gold" }>
  >("/api/public/gallery", ["gallery"]);

  if (data !== null) {
    return data.map((g, i) => ({
      id: g._id,
      src: assetUrl(g.image.url),
      alt: g.image.alt,
      caption: g.caption,
      tone: g.tone,
      span: GALLERY_SPANS[i % GALLERY_SPANS.length],
    }));
  }

  return staticGalleryItems;
}

// ---------------------------------------------------------------------------
// Contact settings
// ---------------------------------------------------------------------------
export type ContactContent = {
  phone: string;
  phoneHref: string;
  email: string;
  address: string;
  hours: string | null;
  mapEmbedUrl: string | null;
  socials: Array<{ label: string; href: string; icon: string }>;
};

export async function getContactSettings(): Promise<ContactContent> {
  const data = await safeGet<{
    contact: Omit<ContactContent, "socials"> | null;
    socials: ContactContent["socials"] | null;
  }>("/api/public/settings", ["settings"]);
  const fallbackSocials = staticSocials.map((item) => ({ ...item }));
  if (!data) return { ...staticContact, mapEmbedUrl: null, socials: fallbackSocials };
  if (!data.contact) return { ...staticContact, mapEmbedUrl: null, socials: data.socials ?? fallbackSocials };
  return {
    phone: data.contact.phone ?? "",
    phoneHref: data.contact.phoneHref ?? "",
    email: data.contact.email ?? "",
    address: data.contact.address ?? "",
    hours: data.contact.hours ?? null,
    mapEmbedUrl: data.contact.mapEmbedUrl ?? null,
    socials: data.socials ?? fallbackSocials,
  };
}

// ---------------------------------------------------------------------------
// General settings (logo, company name)
// ---------------------------------------------------------------------------
export type GeneralSettingsContent = {
  companyName: string;
  logoUrl: string | null;
};

export async function getGeneralSettings(): Promise<GeneralSettingsContent> {
  const data = await safeGet<{
    general: { companyName: string | null; logo?: { url: string } | null } | null;
  }>("/api/public/settings", ["settings"]);
  return {
    companyName: data?.general?.companyName || foundation.name,
    logoUrl: assetUrl(data?.general?.logo?.url) ?? null,
  };
}

// ---------------------------------------------------------------------------
// Home page
// ---------------------------------------------------------------------------
export type HomePageContent = {
  heroOverline: string;
  heroHeadingLine1: string;
  heroHeadingPrefix: string;
  heroHeadingHighlight: string;
  heroHeadingLine3: string;
  heroDescription: string;
  heroImageUrl: string | null;
  heroStats: Array<{ value: string | null; label: string }>;
  introHeading: string;
  introBody: string;
  introImageUrl: string | null;
  focusAreas: string[];
  featuredActivityImageUrl: string | null;
  trustPillars: Array<{ icon: string; title: string; body: string }>;
  donateCtaHeading: string;
  donateCtaBody: string;
  donateCtaExamples: Array<{ amount: string; note: string }>;
};

const FALLBACK_HOME: HomePageContent = {
  heroOverline: `${foundation.city}, ${foundation.state} · Est. ${foundation.registeredYear}`,
  heroHeadingLine1: "Dignity, education",
  heroHeadingPrefix: "and",
  heroHeadingHighlight: "real support",
  heroHeadingLine3: "for our community.",
  heroDescription: `${foundation.name} uplifts families across Nashik through holistic welfare — education, healthcare, and access to the government schemes they are entitled to.`,
  heroImageUrl: "/images/gallery/gallery-final-01.jpeg",
  heroStats: [
    { value: "300+", label: "students supported" },
    { value: "₹25 Lakh+", label: "disbursed in aid" },
    { value: null, label: `Serving since ${foundation.servicesSince}` },
  ],
  introHeading: "A Nashik foundation built on service, trust and faith.",
  introBody: `${foundation.name} was officially registered in ${foundation.registeredYear} and began its welfare services in ${foundation.servicesSince}. From Bharat Nagar, Nashik, we work across healthcare, education and social welfare — helping vulnerable families access the support and opportunities they deserve.`,
  introImageUrl: "/images/gallery/gallery-final-02.jpeg",
  focusAreas: [...foundation.focusAreas],
  featuredActivityImageUrl: "/images/gallery/gallery-final-05.jpeg",
  trustPillars: [
    {
      icon: "ShieldCheck",
      title: "A registered foundation",
      body: `Officially registered since ${foundation.registeredYear} (Reg. ${foundation.registrationNo}), operating openly in Nashik.`,
    },
    {
      icon: "MapPin",
      title: "Local and accountable",
      body: "Run from Bharat Nagar by people who live in the community they serve — no distant intermediaries.",
    },
    {
      icon: "ListChecks",
      title: "Transparent, scheme-led help",
      body: "We connect families to specific government welfare schemes with defined benefits, so support is traceable.",
    },
    {
      icon: "HeartHandshake",
      title: "Service rooted in faith",
      body: "Our work is grounded in compassion and dignity for every person we assist, whatever their circumstances.",
    },
  ],
  donateCtaHeading: "Give once. Change a family’s year.",
  donateCtaBody:
    "Every contribution goes directly into education, healthcare and welfare for families in Nashik. Donations are processed securely through our official donation form.",
  donateCtaExamples: [
    { amount: "₹2,200", note: "supports a child for a month via Bal Sangopan Yojana" },
    { amount: "₹3,000", note: "funds a senior citizen's Vayashree Yojana grant" },
    { amount: "₹5,000+", note: "helps keep more students in school through monetary support" },
  ],
};

export async function getHomePageContent(): Promise<HomePageContent> {
  const page = await safeGet<{ sections: Record<string, unknown> } | null>("/api/public/pages/home", [
    "page-home",
  ]);
  if (!page) return FALLBACK_HOME;
  const s = (page.sections ?? {}) as Partial<{
    heroOverline: string;
    heroHeadingLine1: string;
    heroHeadingPrefix: string;
    heroHeadingHighlight: string;
    heroHeadingLine3: string;
    heroDescription: string;
    heroImage: { url: string } | null;
    heroStats: Array<{ value: string | null; label: string }>;
    introHeading: string;
    introBody: string;
    introImage: { url: string } | null;
    focusAreas: string[];
    featuredActivityImage: { url: string } | null;
    trustPillars: Array<{ icon: string; title: string; body: string }>;
    donateCtaHeading: string;
    donateCtaBody: string;
    donateCtaExamples: Array<{ amount: string; note: string }>;
  }>;

  return {
    heroOverline: s.heroOverline ?? FALLBACK_HOME.heroOverline,
    heroHeadingLine1: s.heroHeadingLine1 ?? FALLBACK_HOME.heroHeadingLine1,
    heroHeadingPrefix: s.heroHeadingPrefix ?? FALLBACK_HOME.heroHeadingPrefix,
    heroHeadingHighlight: s.heroHeadingHighlight ?? FALLBACK_HOME.heroHeadingHighlight,
    heroHeadingLine3: s.heroHeadingLine3 ?? FALLBACK_HOME.heroHeadingLine3,
    heroDescription: s.heroDescription ?? FALLBACK_HOME.heroDescription,
    heroImageUrl: assetUrl(s.heroImage?.url) ?? FALLBACK_HOME.heroImageUrl,
    heroStats: s.heroStats ?? FALLBACK_HOME.heroStats,
    introHeading: s.introHeading ?? FALLBACK_HOME.introHeading,
    introBody: s.introBody ?? FALLBACK_HOME.introBody,
    introImageUrl: assetUrl(s.introImage?.url) ?? FALLBACK_HOME.introImageUrl,
    focusAreas: s.focusAreas ?? FALLBACK_HOME.focusAreas,
    featuredActivityImageUrl: assetUrl(s.featuredActivityImage?.url) ?? FALLBACK_HOME.featuredActivityImageUrl,
    trustPillars: s.trustPillars ?? FALLBACK_HOME.trustPillars,
    donateCtaHeading: s.donateCtaHeading ?? FALLBACK_HOME.donateCtaHeading,
    donateCtaBody: s.donateCtaBody ?? FALLBACK_HOME.donateCtaBody,
    donateCtaExamples: s.donateCtaExamples ?? FALLBACK_HOME.donateCtaExamples,
  };
}

// ---------------------------------------------------------------------------
// About page
// ---------------------------------------------------------------------------
export type AboutPageContent = {
  heroOverline: string;
  heroTitle: string;
  heroLede: string;
  storyParagraphs: string[];
  storyImageUrl: string | null;
  focusAreas: Array<{ icon: string; title: string; body: string }>;
  values: Array<{ icon: string; title: string; body: string }>;
};

const FALLBACK_ABOUT: AboutPageContent = {
  heroOverline: "About the foundation",
  heroTitle: "Service, education and dignity — rooted in Nashik.",
  heroLede:
    "Faizane Auliya Foundation works alongside vulnerable families, helping them access education, healthcare, and the welfare support they deserve.",
  storyParagraphs: [
    `${foundation.name} was officially registered in ${foundation.registeredYear} and began its welfare services in ${foundation.servicesSince}. From our base in Bharat Nagar, Nashik, we focus on the needs closest to home.`,
    foundation.description,
    "Much of our work is practical: helping families navigate and access the government welfare schemes they are eligible for, supporting students, and standing beside those who are often overlooked.",
  ],
  storyImageUrl: null,
  focusAreas: [
    { icon: "GraduationCap", title: "Education", body: "Keeping children in school and raising awareness in underserved areas." },
    { icon: "Stethoscope", title: "Healthcare", body: "Medical aid, awareness and accessible care for the community." },
    { icon: "HeartHandshake", title: "Social welfare", body: "Connecting families to the support and resources they are entitled to." },
  ],
  values: [
    { icon: "Shield", title: "Dignity first", body: "Every person we assist is treated with respect, never as a statistic." },
    { icon: "Users", title: "Rooted in community", body: "Run locally in Bharat Nagar, Nashik, by people who live here." },
    { icon: "Sparkles", title: "Service through faith", body: "Compassion and responsibility guide all of our welfare work." },
  ],
};

// ---------------------------------------------------------------------------
// Testimonials, impact stats, schemes, donation categories (Phase 5 / Phase 4)
// ---------------------------------------------------------------------------
export type TestimonialContent = { name: string; role: string | null; quote: string; photoUrl: string | null };
export type ImpactStatContent = {
  value: string;
  label: string;
  icon: string | null;
  source: string | null;
};
export type SchemeContent = {
  slug: string;
  title: string;
  description: string;
  icon: string | null;
  imageUrl: string | null;
  benefits: string[];
  reach: string | null;
};
export type DonationCategoryContent = { id: string; name: string };

export async function getTestimonials(): Promise<TestimonialContent[]> {
  const data = await safeGet<
    Array<{ name: string; role: string | null; quote: string; photo?: { url: string } | null }>
  >("/api/public/testimonials", ["testimonials"]);
  if (!data) return [];
  return data.map((t) => ({ name: t.name, role: t.role, quote: t.quote, photoUrl: assetUrl(t.photo?.url) }));
}

export async function getImpactStats(): Promise<ImpactStatContent[]> {
  const data = await safeGet<
    Array<{ value: string; label: string; icon: string | null; suffix?: string | null; source?: string | null }>
  >(
    "/api/public/impact-stats",
    ["impact-stats"],
  );
  if (data === null) {
    return staticImpactStats.map((stat) => ({
      value: `${stat.value}${stat.suffix ?? ""}`,
      label: stat.label,
      icon: null,
      source: stat.source,
    }));
  }
  return data.map((stat) => ({ ...stat, source: stat.source ?? null }));
}

export async function getSchemes(): Promise<SchemeContent[]> {
  const data = await safeGet<
    Array<{
      slug: string;
      title: string;
      description: string;
      icon: string | null;
      image?: { url: string } | null;
      benefits?: string[];
      reach?: string | null;
    }>
  >("/api/public/schemes", ["schemes"]);
  const items = data === null
    ? staticSchemes.map((scheme) => ({
      slug: scheme.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      title: scheme.name,
      description: scheme.detail,
      icon: null,
      image: null,
      benefits: [],
      reach: scheme.reach,
    }))
    : data;
  return items.map((s) => ({
    slug: s.slug,
    title: s.title,
    description: s.description,
    icon: s.icon,
    imageUrl: assetUrl(s.image?.url),
    benefits: s.benefits ?? [],
    reach: s.reach ?? null,
  }));
}

export type PressReleaseContent = {
  slug: string;
  title: string;
  excerpt: string;
  body: string | null;
  date: string;
  imageUrl: string | null;
};

export async function getPressReleases(): Promise<PressReleaseContent[]> {
  const data = await safeGet<
    Array<{
      slug: string;
      title: string;
      excerpt: string;
      body: string | null;
      date: string;
      image?: { url: string } | null;
    }>
  >("/api/public/press-releases", ["press-releases"]);
  if (!data) return [];
  return data.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    body: p.body,
    date: p.date,
    imageUrl: assetUrl(p.image?.url),
  }));
}

export async function getDonationCategories(): Promise<DonationCategoryContent[]> {
  const data = await safeGet<Array<{ _id: string; name: string }>>(
    "/api/public/donations/categories",
    ["donation-categories"],
  );
  return data?.map((category) => ({ id: category._id, name: category.name })) ?? [];
}

export type MissionVisionContent = { mission: string; vision: string };

export async function getMissionVisionContent(): Promise<MissionVisionContent> {
  const page = await safeGet<{ sections?: Partial<MissionVisionContent> } | null>(
    "/api/public/pages/mission-vision",
    ["page-mission-vision"],
  );
  if (!page) return { mission: foundation.mission, vision: foundation.vision };
  return {
    mission: page.sections?.mission ?? foundation.mission,
    vision: page.sections?.vision ?? foundation.vision,
  };
}

export type PageSeoContent = { title: string | null; description: string | null; ogImage?: { url: string } | null };

export async function getPageSeo(slug: string): Promise<PageSeoContent | null> {
  const page = await safeGet<{ seo?: PageSeoContent } | null>(
    `/api/public/pages/${encodeURIComponent(slug)}`,
    [`page-${slug}`],
  );
  return page?.seo ?? null;
}

export async function getAboutPageContent(): Promise<AboutPageContent> {
  const page = await safeGet<{ sections: Partial<AboutPageContent> & { storyImage?: { url: string } | null } } | null>(
    "/api/public/pages/about",
    ["page-about"],
  );
  if (!page) return FALLBACK_ABOUT;
  const s = page.sections ?? {};
  return {
    heroOverline: s.heroOverline ?? FALLBACK_ABOUT.heroOverline,
    heroTitle: s.heroTitle ?? FALLBACK_ABOUT.heroTitle,
    heroLede: s.heroLede ?? FALLBACK_ABOUT.heroLede,
    storyParagraphs: s.storyParagraphs ?? FALLBACK_ABOUT.storyParagraphs,
    storyImageUrl: assetUrl(s.storyImage?.url) ?? FALLBACK_ABOUT.storyImageUrl,
    focusAreas: s.focusAreas ?? FALLBACK_ABOUT.focusAreas,
    values: s.values ?? FALLBACK_ABOUT.values,
  };
}
