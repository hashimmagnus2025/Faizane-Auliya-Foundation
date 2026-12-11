import type { Metadata } from "next";
import { TeamManager } from "@/components/admin/TeamManager";

export const metadata: Metadata = { title: "Team — Admin", robots: { index: false, follow: false } };

export default function AdminTeamPage() {
  return <TeamManager />;
}
