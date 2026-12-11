/**
 * Verified impact figures and government-scheme work.
 * Source: https://fafnashik.com/causes/ (Phase 00 audit).
 * These are the ONLY impact numbers used on the site — no figures are invented.
 * The broken "$20,46" donation total from the live site is deliberately NOT
 * used; see FAF_PROJECT_AUDIT.md §9 item #3 (pending client verification).
 */

export type Stat = {
  value: string;
  suffix?: string;
  label: string;
  source: string;
};

/** Headline "numbers as evidence" — all verbatim from the Causes page. */
export const impactStats: Stat[] = [
  {
    value: "300",
    suffix: "+",
    label: "Students supported",
    source: "Education Support — Monetary Support",
  },
  {
    value: "25",
    suffix: " Lakh+",
    label: "Rupees disbursed in aid",
    source: "Total education monetary support",
  },
  {
    value: "400",
    suffix: "+",
    label: "Children & families reached",
    source: "Educational Awareness Program",
  },
  {
    value: "70",
    suffix: "%",
    label: "Of recipients are girl children",
    source: "Education Support — Monetary Support",
  },
];

export type Scheme = {
  name: string;
  detail: string;
  reach: string;
};

/** Government welfare schemes FAF helps beneficiaries access (verbatim). */
export const schemes: Scheme[] = [
  {
    name: "Sanjay Gandhi Niradhar Yojana",
    detail: "₹1,000 – ₹1,500 / month for destitute, widows, and disabled persons",
    reach: "60+ individuals",
  },
  {
    name: "Bal Sangopan Yojana",
    detail: "₹2,200 / month supporting orphaned and vulnerable children",
    reach: "300 children",
  },
  {
    name: "Vayashree Yojana",
    detail: "₹3,000 one-time grant for senior citizens",
    reach: "300+ seniors",
  },
  {
    name: "Income Certificate & PAN Card Assistance",
    detail: "Help securing essential identity and income documentation",
    reach: "300+ beneficiaries",
  },
  {
    name: "Gharelu Kamgar Registration",
    detail: "Registering domestic workers for welfare benefits",
    reach: "200+ workers",
  },
  {
    name: "Handicap Certificate & Government Aid",
    detail: "Processing disability certificates and linked government aid",
    reach: "25+ cases",
  },
];
