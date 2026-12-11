import type { Metadata } from "next";
import { ActivitiesManager } from "@/components/admin/ActivitiesManager";

export const metadata: Metadata = { title: "Activities — Admin", robots: { index: false, follow: false } };

export default function AdminActivitiesPage() {
  return <ActivitiesManager />;
}
