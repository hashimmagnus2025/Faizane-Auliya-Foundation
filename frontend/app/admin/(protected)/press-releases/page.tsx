import type { Metadata } from "next";
import { PressReleasesManager } from "@/components/admin/PressReleasesManager";

export const metadata: Metadata = { title: "Press Releases — Admin", robots: { index: false, follow: false } };

export default function AdminPressReleasesPage() {
  return <PressReleasesManager />;
}
