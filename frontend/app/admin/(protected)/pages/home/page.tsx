import type { Metadata } from "next";
import { HomePageManager } from "@/components/admin/HomePageManager";

export const metadata: Metadata = { title: "Home Page — Admin", robots: { index: false, follow: false } };

export default function AdminHomePagePage() {
  return <HomePageManager />;
}
