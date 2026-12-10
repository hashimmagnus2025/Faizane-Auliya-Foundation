/**
 * FAF site-wide content — single source of truth.
 * All values are verbatim from the Phase 00 audit of https://fafnashik.com/.
 * Nothing here is invented. Items needing client verification are marked
 * with `VERIFY:` comments and must not be presented as fact until confirmed.
 */

/** Canonical production origin (no trailing slash). Confirm with owner. */
export const siteUrl = "https://fafnashik.com";

export const foundation = {
  name: "Faizane Auliya Foundation",
  shortName: "FAF",
  city: "Nashik",
  state: "Maharashtra",
  country: "India",
  registrationNo: "F-0020260(NSK)",
  registeredYear: "2019",
  servicesSince: "2020",
  // Verbatim vision & mission from the live site.
  vision:
    "Empowering individuals through education and access to government schemes, ensuring a sustainable, educated, and healthier society.",
  mission:
    "Our mission is to uplift communities by providing holistic welfare services that promote education, skill development, and access to essential resources.",
  // Verbatim footer description from the live site.
  description:
    "Faizane Auliya Foundation is a charitable organization dedicated to supporting vulnerable communities. With a focus on humanitarian aid, the foundation actively works in the areas of relief, rehabilitation, and education.",
  focusAreas: ["Healthcare", "Education", "Social welfare"],
} as const;

export const contact = {
  phone: "098818 62777",
  phoneHref: "tel:+919881862777",
  email: "info@fafnashik.com",
  address:
    "Lane No. 2, opposite Sarkar Medical, Bharat Nagar, Nashik, Maharashtra 422006, India",
  // VERIFY: office hours were not present on the live site — request from client.
  hours: null as string | null,
} as const;

export const socials = [
  { label: "Facebook", href: "https://www.facebook.com/", icon: "facebook" },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@faizaneauliyafoundationnas138",
    icon: "youtube",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/faizane-auliya-foundation-b96812223/",
    icon: "linkedin",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/faizane_auliya_foundation_in/",
    icon: "instagram",
  },
] as const;

/** Primary navigation — mirrors the approved 8-page structure. */
export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Our Activities", href: "/activities" },
  { label: "Our Team", href: "/team" },
  { label: "Gallery", href: "/gallery" },
  { label: "Donate", href: "/donate" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Contact Us", href: "/contact" },
] as const;

export const donation = {
  // Verified external donation form from the live site.
  externalFormUrl: "https://donate.fafnashik.com/donation/createform",
  // VERIFY: no UPI ID / QR / bank details were published on the live site.
  // Do not render payment details until the client supplies verified values.
  upiId: null as string | null,
  qrImage: null as string | null,
  bankDetails: null as null | {
    accountName: string;
    accountNumber: string;
    ifsc: string;
    bank: string;
  },
} as const;
