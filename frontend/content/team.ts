/**
 * FAF governing body — verbatim from https://fafnashik.com/teampage/.
 * Names and designations verified in the Phase 00 audit (match exactly).
 * Only the President has a published bio; other members intentionally have
 * no bio rather than an invented one.
 *
 * Photos: downloaded directly from the live site's own team page
 * (fafnashik.com/wp-content/uploads/2025/03/...), matched to each named
 * member exactly as the foundation's own site presents them — not generated
 * or substituted.
 */

export type TeamMember = {
  name: string;
  role: string;
  bio: string | null;
  photo: string | null;
};

export const team: TeamMember[] = [
  {
    name: "Anis Halim Patel",
    role: "President",
    bio: "He is the president of the organization and oversees all administrative decisions while providing leadership.",
    photo: "/images/team/anis-halim-patel.png",
  },
  {
    name: "Riyazuddin Mohiyuddin Shaikh",
    role: "Vice President",
    bio: null,
    photo: "/images/team/riyazuddin-shaikh.png",
  },
  {
    name: "Nazimuddin Husnoddin Kazi",
    role: "Secretary",
    bio: null,
    photo: "/images/team/nazimuddin-kazi.png",
  },
  {
    name: "Fakir Muhammad Shaikh",
    role: "Joint Secretary",
    bio: null,
    photo: "/images/team/fakir-muhammad-shaikh.png",
  },
  {
    name: "Sadiq Husain Mohammad Patel",
    role: "Treasurer",
    bio: null,
    photo: "/images/team/sadiq-husain-patel.png",
  },
  {
    name: "Abdul Ghaffar Ali Mohammad",
    role: "Assistant Treasurer",
    bio: null,
    photo: "/images/team/abdul-ghaffar.png",
  },
  {
    name: "Razzak Hasham Sayyed",
    role: "Member",
    bio: null,
    photo: "/images/team/razzak-hasham-sayyed.jpg",
  },
];
