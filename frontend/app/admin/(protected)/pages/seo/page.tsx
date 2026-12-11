import type { Metadata } from "next";
import { MetadataManager } from "@/components/admin/MetadataManager";

export const metadata: Metadata = { title: "SEO Metadata — Admin", robots: { index: false, follow: false } };

export default function AdminSeoPage() {
  return <MetadataManager />;
}
