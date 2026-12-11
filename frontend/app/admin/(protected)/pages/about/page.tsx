import type { Metadata } from "next";
import { AboutPageManager } from "@/components/admin/AboutPageManager";

export const metadata: Metadata = { title: "About Page — Admin", robots: { index: false, follow: false } };

export default function AdminAboutPagePage() {
  return <AboutPageManager />;
}
