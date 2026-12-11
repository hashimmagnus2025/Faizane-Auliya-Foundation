import type { Metadata } from "next";
import { ImpactStatsManager } from "@/components/admin/ImpactStatsManager";

export const metadata: Metadata = { title: "Impact Statistics — Admin", robots: { index: false, follow: false } };

export default function AdminImpactStatsPage() {
  return <ImpactStatsManager />;
}
