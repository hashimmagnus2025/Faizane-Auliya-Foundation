/**
 * FAF governing body — verbatim from https://fafnashik.com/teampage/.
 * Names and designations verified in the Phase 00 audit (match exactly).
 * Only the President has a published bio; other members intentionally have
 * no bio rather than an invented one. `photo` is null until real portraits
 * are supplied — no fabricated portraits are used.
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
    photo: null,
  },
  { name: "Riyazuddin Mohiyuddin Shaikh", role: "Vice President", bio: null, photo: null },
  { name: "Nazimuddin Husnoddin Kazi", role: "Secretary", bio: null, photo: null },
  { name: "Fakir Muhammad Shaikh", role: "Joint Secretary", bio: null, photo: null },
  { name: "Sadiq Husain Mohammad Patel", role: "Treasurer", bio: null, photo: null },
  { name: "Abdul Ghaffar Ali Mohammad", role: "Assistant Treasurer", bio: null, photo: null },
  { name: "Razzak Hasham Sayyed", role: "Member", bio: null, photo: null },
];
