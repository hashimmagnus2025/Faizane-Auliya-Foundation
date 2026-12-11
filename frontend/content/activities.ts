/**
 * FAF activities / programs.
 * Descriptions are verbatim from https://fafnashik.com/activitypage/.
 *
 * NOTE (Phase 00 finding): on the live site the "Education" and
 * "Women Empowerment" descriptions were SWAPPED. They are restored to the
 * logical mapping below. This correction is pending client confirmation —
 * see FAF_PROJECT_AUDIT.md §9 item #1.
 *
 * "Disaster Relief" appears on the live homepage without a full description;
 * it is intentionally omitted here until verified copy is supplied, rather
 * than inventing a description.
 */

export type Activity = {
  slug: string;
  title: string;
  description: string;
  icon: string; // lucide-react icon name
};

export const activities: Activity[] = [
  {
    slug: "education",
    title: "Education",
    // (Corrected: this was shown under "Women Empowerment" on the live site.)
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
    // (Corrected: this was shown under "Education" on the live site.)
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
