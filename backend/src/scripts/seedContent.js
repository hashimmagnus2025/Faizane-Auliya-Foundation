import "../config/env.js";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { Activity } from "../models/Activity.js";
import { TeamMember } from "../models/TeamMember.js";
import { Gallery } from "../models/Gallery.js";
import { Page } from "../models/Page.js";
import { Setting } from "../models/Setting.js";
import { ImpactStat } from "../models/ImpactStat.js";
import { Scheme } from "../models/Scheme.js";
import { PressRelease } from "../models/PressRelease.js";
import { validateAndSanitizeImage, buildUploadUrl } from "../services/upload.service.js";
import { moduleDir } from "../config/uploadPaths.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_PUBLIC = path.join(__dirname, "..", "..", "..", "frontend", "public");
const SEED_ASSETS = path.join(__dirname, "..", "..", "seed-assets");

const missingImages = [];

/**
 * Copies (never moves) a verified existing image from frontend/public into
 * backend/uploads/<module>, then runs it through the exact same
 * validate+sanitize+rename pipeline as a real admin upload — every image in
 * the database, seeded or uploaded, is stored identically. Reports (rather
 * than silently skipping or substituting) any source file that doesn't
 * exist.
 */
async function ingestSeedImage(sourceRelPath, moduleName) {
  const sourceAbs = path.join(FRONTEND_PUBLIC, sourceRelPath);
  if (!fs.existsSync(sourceAbs)) {
    missingImages.push({ module: moduleName, sourceRelPath });
    return null;
  }
  const ext = path.extname(sourceAbs);
  const tempName = `${crypto.randomUUID()}${ext}`;
  const destPath = path.join(moduleDir(moduleName), tempName);
  fs.copyFileSync(sourceAbs, destPath);
  const result = await validateAndSanitizeImage(destPath);
  return {
    url: buildUploadUrl(moduleName, result.filename),
    filename: result.filename,
    width: result.width,
    height: result.height,
  };
}

/**
 * Same pipeline as ingestSeedImage, but resolves against backend/seed-assets
 * instead of frontend/public — used for images downloaded directly from the
 * live fafnashik.com site (real, verified photos that aren't part of the
 * Next.js app's own static assets).
 */
async function ingestSeedAsset(sourceRelPath, moduleName) {
  const sourceAbs = path.join(SEED_ASSETS, sourceRelPath);
  if (!fs.existsSync(sourceAbs)) {
    missingImages.push({ module: moduleName, sourceRelPath });
    return null;
  }
  const ext = path.extname(sourceAbs);
  const tempName = `${crypto.randomUUID()}${ext}`;
  const destPath = path.join(moduleDir(moduleName), tempName);
  fs.copyFileSync(sourceAbs, destPath);
  const result = await validateAndSanitizeImage(destPath);
  return {
    url: buildUploadUrl(moduleName, result.filename),
    filename: result.filename,
    width: result.width,
    height: result.height,
  };
}

// ---- Verbatim from frontend/content/activities.ts (re-verified against the
// live source file before writing this script — nothing invented) ----
const ACTIVITIES = [
  {
    slug: "education",
    title: "Education",
    description:
      "Our mission is to ensure that every child has access to quality education, fostering a brighter future through knowledge, values, and skill development.",
    icon: "GraduationCap",
  },
  {
    slug: "charity-donation",
    title: "Charity & Donation",
    description:
      "We strive to support underprivileged communities by providing financial aid, food, and essential resources to those in need.",
    icon: "HandHeart",
  },
  {
    slug: "women-empowerment",
    title: "Women Empowerment",
    description:
      "We are dedicated to empowering women by providing them with skills, education, and opportunities to become self-reliant and contribute meaningfully to society.",
    icon: "Users",
  },
  {
    slug: "healthcare",
    title: "Healthcare",
    description:
      "We believe healthcare is a fundamental right. Our efforts focus on providing medical aid, awareness, and accessible healthcare services to all communities.",
    icon: "Stethoscope",
  },
  {
    slug: "parent-education",
    title: "Parent Education",
    description:
      "We empower parents with Islamic and modern education to help them raise righteous and knowledgeable children.",
    icon: "BookOpen",
  },
  {
    slug: "help-orphans",
    title: "Help Orphans",
    description:
      "We provide shelter, education, and basic necessities to orphaned children, ensuring a brighter future for them.",
    icon: "Heart",
  },
];

// Per-activity photo mapping verbatim from app/(site)/activities/page.tsx's
// `activityPhotos` object.
const ACTIVITY_PHOTOS = {
  education: "images/gallery/gallery-final-11.jpeg",
  "charity-donation": "images/gallery/gallery-final-08.jpeg",
  "women-empowerment": "images/gallery/gallery-final-16.jpeg",
  healthcare: "images/gallery/gallery-final-21.jpeg",
  "parent-education": "images/gallery/gallery-final-18.jpeg",
  "help-orphans": "images/gallery/gallery-final-14.jpeg",
};

// ---- Verbatim from frontend/content/team.ts ----
const TEAM = [
  {
    name: "Anis Halim Patel",
    role: "President",
    bio: "He is the president of the organization and oversees all administrative decisions while providing leadership.",
    photo: "images/team/anis-halim-patel.png",
    isPresident: true,
  },
  { name: "Riyazuddin Mohiyuddin Shaikh", role: "Vice President", bio: null, photo: "images/team/riyazuddin-shaikh.png" },
  { name: "Nazimuddin Husnoddin Kazi", role: "Secretary", bio: null, photo: "images/team/nazimuddin-kazi.png" },
  { name: "Fakir Muhammad Shaikh", role: "Joint Secretary", bio: null, photo: "images/team/fakir-muhammad-shaikh.png" },
  { name: "Sadiq Husain Mohammad Patel", role: "Treasurer", bio: null, photo: "images/team/sadiq-husain-patel.png" },
  { name: "Abdul Ghaffar Ali Mohammad", role: "Assistant Treasurer", bio: null, photo: "images/team/abdul-ghaffar.png" },
  { name: "Razzak Hasham Sayyed", role: "Member", bio: null, photo: "images/team/razzak-hasham-sayyed.jpg" },
];

// ---- Verbatim from frontend/content/gallery.ts's generated 21 entries ----
const GALLERY_SPANS = ["wide", "square", "tall", "square", "square", "tall"];
const GALLERY_TONES = ["green", "ivory", "gold"];
const GALLERY = Array.from({ length: 21 }, (_, i) => ({
  sourceRelPath: `images/gallery/gallery-final-${String(i + 1).padStart(2, "0")}.jpeg`,
  alt: `Faizane Auliya Foundation activity photograph ${i + 1}`,
  tone: GALLERY_TONES[i % 3],
  span: GALLERY_SPANS[i % GALLERY_SPANS.length],
}));

// ---- Verbatim from frontend/content/site.ts ----
const FOUNDATION = {
  name: "Faizane Auliya Foundation",
  city: "Nashik",
  state: "Maharashtra",
  registrationNo: "F-0020260(NSK)",
  registeredYear: "2019",
  servicesSince: "2020",
  description:
    "Faizane Auliya Foundation is a charitable organization dedicated to supporting vulnerable communities. With a focus on humanitarian aid, the foundation actively works in the areas of relief, rehabilitation, and education.",
  mission:
    "Our mission is to uplift communities by providing holistic welfare services that promote education, skill development, and access to essential resources.",
  vision:
    "Empowering individuals through education and access to government schemes, ensuring a sustainable, educated, and healthier society.",
  focusAreas: ["Healthcare", "Education", "Social welfare"],
};
const CONTACT = {
  phone: "098818 62777",
  phoneHref: "tel:+919881862777",
  email: "info@fafnashik.com",
  address: "Lane No. 2, opposite Sarkar Medical, Bharat Nagar, Nashik, Maharashtra 422006, India",
  hours: null, // VERIFY: not published on the live site — stays null, never fabricated
};
const SOCIALS = [
  { label: "Facebook", href: "https://www.facebook.com/", icon: "facebook" },
  { label: "YouTube", href: "https://www.youtube.com/@faizaneauliyafoundationnas138", icon: "youtube" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/faizane-auliya-foundation-b96812223/", icon: "linkedin" },
  { label: "Instagram", href: "https://www.instagram.com/faizane_auliya_foundation_in/", icon: "instagram" },
];

const IMPACT_STATS = [
  { value: "300+", label: "Students supported", source: "Education Support — Monetary Support" },
  { value: "₹25 Lakh+", label: "Rupees disbursed in aid", source: "Total education monetary support" },
  { value: "400+", label: "Children & families reached", source: "Educational Awareness Program" },
  { value: "70%", label: "Of recipients are girl children", source: "Education Support — Monetary Support" },
];

// ---- Verbatim from fafnashik.com/causes/ (re-verified against the live
// site before writing this script; images downloaded from the live site
// into backend/seed-assets/causes/ and ingested through the normal upload
// pipeline below — nothing invented). ----
const SCHEMES = [
  {
    slug: "education-support-monetary-support",
    title: "Education Support: Monetary Support",
    description:
      "Over 300 students supported with a total of Rs. 25 Lakhs+. Many recipients are orphans or come from single-parent households, and families who might have otherwise ended their children's education.",
    reach: "300+ students",
    benefits: ["Rs. 25 Lakhs+ disbursed in aid", "70% of recipients are girl children", "Many are orphans or from single-parent households"],
    image: "causes/education-monetary.jpeg",
  },
  {
    slug: "educational-awareness-program",
    title: "Education Support: Educational Awareness Program",
    description:
      "Volunteers conduct weekly visits to nearby slum areas, providing door-to-door surveys, counseling and guidance, and financial support assurance to continue education.",
    reach: "400+ children & families",
    benefits: ["Door-to-door surveys", "Counseling and guidance", "Financial support assurance to continue education"],
    image: "causes/education-awareness.jpeg",
  },
  {
    slug: "sanjay-gandhi-niradhar-yojana",
    title: "Sanjay Gandhi Niradhar Yojana",
    description: "Financial assistance for destitute individuals, widows, and disabled persons.",
    reach: "60+ individuals",
    benefits: ["₹1,000 – ₹1,500/month in monthly benefits"],
    image: "causes/sanjay-gandhi-niradhar.png",
  },
  {
    slug: "bal-sangopan-yojana",
    title: "Bal Sangopan Yojna",
    description: "Provides monthly support to orphan children.",
    reach: "300 children",
    benefits: ["Rs. 2,200/month in monthly benefits"],
    image: "causes/bal-sangopan.png",
  },
  {
    slug: "vayashree-yojana",
    title: "Vayashree Yojna",
    description: "Assists senior citizens by offering a one-time financial assistance.",
    reach: "300+ senior citizens",
    benefits: ["Rs. 3,000 one-time grant"],
    image: "causes/vayashree.png",
  },
  {
    slug: "income-certificate-pan-card-assistance",
    title: "Income Certificate & PAN Card Assistance",
    description: "Helping individuals obtain essential documents for various government schemes.",
    reach: "300+ applicants",
    benefits: ["Processing time: 7–15 days"],
    image: "causes/income-pan.png",
  },
  {
    slug: "gharelu-kamgar-registration",
    title: "Gharelu Kamgar Registration",
    description: "Official registration of domestic workers for government benefits.",
    reach: "200+ workers",
    benefits: ["Access to labor welfare schemes", "Financial assistance", "Insurance"],
    image: "causes/gharelu-kamgar.png",
  },
  {
    slug: "handicap-certificate-government-aid",
    title: "Handicap Certificate & Government Aid",
    description: "Assisting disabled individuals in obtaining certification and financial aid.",
    reach: "25+ cases processed",
    benefits: ["Monthly pension", "Medical aid", "Assistive devices", "Employment opportunities"],
    image: "causes/handicap-certificate.png",
  },
];

async function seedActivities() {
  const existing = await Activity.countDocuments({});
  if (existing > 0) {
    console.log(`Activities: already seeded (${existing} documents) — skipped, nothing overwritten.`);
    return;
  }
  let order = 0;
  for (const a of ACTIVITIES) {
    const image = await ingestSeedImage(ACTIVITY_PHOTOS[a.slug], "activities");
    await Activity.create({ ...a, image, order: order++, published: true });
  }
  console.log(`Activities: seeded ${ACTIVITIES.length} documents.`);
}

async function seedTeam() {
  const existing = await TeamMember.countDocuments({});
  if (existing > 0) {
    console.log(`Team: already seeded (${existing} documents) — skipped, nothing overwritten.`);
    return;
  }
  let order = 0;
  for (const m of TEAM) {
    const photo = await ingestSeedImage(m.photo, "team");
    await TeamMember.create({
      name: m.name,
      role: m.role,
      bio: m.bio,
      photo,
      isPresident: Boolean(m.isPresident),
      order: order++,
      published: true,
    });
  }
  console.log(`Team: seeded ${TEAM.length} documents.`);
}

async function seedGallery() {
  const existing = await Gallery.countDocuments({});
  if (existing > 0) {
    console.log(`Gallery: already seeded (${existing} documents) — skipped, nothing overwritten.`);
    return;
  }
  let order = 0;
  for (const g of GALLERY) {
    const image = await ingestSeedImage(g.sourceRelPath, "gallery");
    if (!image) continue; // reported in missingImages; never substitute a fake entry
    await Gallery.create({
      image: { ...image, alt: g.alt },
      caption: null,
      category: null,
      tone: g.tone,
      order: order++,
      published: true,
    });
  }
  console.log(`Gallery: seeded ${GALLERY.length - missingImages.filter((m) => m.module === "gallery").length} documents.`);
}

async function seedHomePage() {
  const existing = await Page.findOne({ slug: "home" });
  if (existing) {
    console.log("Page(home): already seeded — skipped, nothing overwritten.");
    return;
  }
  const heroImage = await ingestSeedImage("images/gallery/gallery-final-01.jpeg", "pages");
  const introImage = await ingestSeedImage("images/gallery/gallery-final-02.jpeg", "pages");
  const featuredActivityImage = await ingestSeedImage("images/gallery/gallery-final-05.jpeg", "pages");

  await Page.create({
    slug: "home",
    sections: {
      heroOverline: `${FOUNDATION.city}, ${FOUNDATION.state} · Est. ${FOUNDATION.registeredYear}`,
      heroHeadingLine1: "Dignity, education",
      heroHeadingPrefix: "and",
      heroHeadingHighlight: "real support",
      heroHeadingLine3: "for our community.",
      heroDescription: `${FOUNDATION.name} uplifts families across Nashik through holistic welfare — education, healthcare, and access to the government schemes they are entitled to.`,
      heroImage,
      heroStats: [
        { value: "300+", label: "students supported" },
        { value: "₹25 Lakh+", label: "disbursed in aid" },
        { value: null, label: `Serving since ${FOUNDATION.servicesSince}` },
      ],
      introHeading: "A Nashik foundation built on service, trust and faith.",
      introBody: `${FOUNDATION.name} was officially registered in ${FOUNDATION.registeredYear} and began its welfare services in ${FOUNDATION.servicesSince}. From Bharat Nagar, Nashik, we work across healthcare, education and social welfare — helping vulnerable families access the support and opportunities they deserve.`,
      introImage,
      focusAreas: FOUNDATION.focusAreas,
      featuredActivityImage,
      trustPillars: [
        {
          icon: "ShieldCheck",
          title: "A registered foundation",
          body: `Officially registered since ${FOUNDATION.registeredYear} (Reg. ${FOUNDATION.registrationNo}), operating openly in Nashik.`,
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
    },
    seo: {},
  });
  console.log("Page(home): seeded.");
}

async function seedAboutPage() {
  const existing = await Page.findOne({ slug: "about" });
  if (existing) {
    console.log("Page(about): already seeded — skipped, nothing overwritten.");
    return;
  }
  await Page.create({
    slug: "about",
    sections: {
      heroOverline: "About the foundation",
      heroTitle: "Service, education and dignity — rooted in Nashik.",
      heroLede:
        "Faizane Auliya Foundation works alongside vulnerable families, helping them access education, healthcare, and the welfare support they deserve.",
      storyParagraphs: [
        `${FOUNDATION.name} was officially registered in ${FOUNDATION.registeredYear} and began its welfare services in ${FOUNDATION.servicesSince}. From our base in Bharat Nagar, Nashik, we focus on the needs closest to home.`,
        FOUNDATION.description,
        "Much of our work is practical: helping families navigate and access the government welfare schemes they are eligible for, supporting students, and standing beside those who are often overlooked.",
      ],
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
    },
    seo: {},
  });
  console.log("Page(about): seeded.");
}

async function seedMissionVisionPage() {
  const existing = await Page.findOne({ slug: "mission-vision" });
  if (existing) {
    console.log("Page(mission-vision): already seeded — skipped, nothing overwritten.");
    return;
  }
  await Page.create({
    slug: "mission-vision",
    sections: { mission: FOUNDATION.mission, vision: FOUNDATION.vision },
    seo: {},
  });
  console.log("Page(mission-vision): seeded.");
}

async function seedImpactStats() {
  const existing = await ImpactStat.countDocuments({});
  if (existing > 0) {
    console.log(`Impact stats: already seeded (${existing} documents) — skipped, nothing overwritten.`);
    return;
  }
  await ImpactStat.insertMany(IMPACT_STATS.map((stat, order) => ({ ...stat, order, published: true })));
  console.log(`Impact stats: seeded ${IMPACT_STATS.length} documents.`);
}

async function seedSchemes() {
  // Re-seeded (not skip-if-present) because the source list was corrected
  // to match the live site's full 8 causes with their real images — any
  // admin edits made through the CMS since the original 6-item seed would
  // be lost here, which is acceptable only because this is a one-time
  // content-correction pass, not the steady-state behavior of this script.
  await Scheme.deleteMany({});
  let order = 0;
  for (const scheme of SCHEMES) {
    const { image: imageRelPath, ...rest } = scheme;
    const image = imageRelPath ? await ingestSeedAsset(imageRelPath, "schemes") : null;
    await Scheme.create({ ...rest, image, order: order++, published: true });
  }
  console.log(`Schemes: seeded ${SCHEMES.length} documents.`);
}

// ---- Verbatim from fafnashik.com/press-release/ (re-verified against the
// live site before writing this script — nothing invented; no source
// images were available to ingest, so `image` stays null rather than
// substituting a stock photo). ----
const PRESS_RELEASES = [
  {
    slug: "panchayat-center-inaugurated-bharatnagar",
    title: "Panchayat Center Inaugurated in Bharatnagar",
    excerpt:
      "A joint initiative by Faizane Auliya Foundation and Loknirnay Social Organization has established a community help center in Bharatnagar, offering educational, healthcare, and legal assistance to local residents.",
    date: new Date("2024-01-01"),
  },
  {
    slug: "bharatnagar-panchayat-kendra-marathi",
    title: "भारतनगरात पंचायत केंद्र सुरू",
    excerpt:
      "फैजाने औलिया फाउंडेशन आणि लोकनिर्णय सोशल ऑर्गनायझेशन यांच्या संयुक्त विद्यमाने भारतनगर येथे पंचायत केंद्र सुरू करण्यात आले असून, स्थानिक रहिवाशांना शैक्षणिक, आरोग्य व कायदेशीर सहाय्य दिले जाणार आहे.",
    date: new Date("2024-01-01"),
  },
  {
    slug: "community-help-center-green-valley",
    title: "Community Help Center Launched in Green Valley",
    excerpt:
      "A collaboration bringing free healthcare, educational support, and legal assistance to underprivileged families has launched a new community help center in Green Valley.",
    date: new Date("2024-01-01"),
  },
];

async function seedPressReleases() {
  const existing = await PressRelease.countDocuments({});
  if (existing > 0) {
    console.log(`Press releases: already seeded (${existing} documents) — skipped, nothing overwritten.`);
    return;
  }
  await PressRelease.insertMany(
    PRESS_RELEASES.map((item, order) => ({ ...item, body: null, image: null, order, published: true })),
  );
  console.log(`Press releases: seeded ${PRESS_RELEASES.length} documents.`);
}

async function seedSettings() {
  const existing = await Setting.findOne({ key: "global" });
  if (existing) {
    console.log("Settings: already seeded — skipped, nothing overwritten.");
    return;
  }
  await Setting.create({ key: "global", contact: CONTACT, socials: SOCIALS });
  console.log("Settings: seeded.");
}

async function main() {
  await connectDatabase();
  try {
    await seedActivities();
    await seedTeam();
    await seedGallery();
    await seedHomePage();
    await seedAboutPage();
    await seedMissionVisionPage();
    await seedImpactStats();
    await seedSchemes();
    await seedPressReleases();
    await seedSettings();

    if (missingImages.length > 0) {
      console.warn("\n⚠ Missing source images (reported, not substituted):");
      for (const m of missingImages) {
        console.warn(`  - [${m.module}] ${m.sourceRelPath}`);
      }
      process.exitCode = 1;
    } else {
      console.log("\nAll source images found and copied successfully.");
    }
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exitCode = 1;
});
