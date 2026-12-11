import type { Metadata } from "next";
import { MissionVisionManager } from "@/components/admin/MissionVisionManager";

export const metadata: Metadata = { title: "Mission & Vision — Admin", robots: { index: false, follow: false } };

export default function AdminMissionVisionPage() {
  return <MissionVisionManager />;
}
