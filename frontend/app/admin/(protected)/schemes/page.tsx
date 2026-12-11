import type { Metadata } from "next";
import { SchemesManager } from "@/components/admin/SchemesManager";

export const metadata: Metadata = { title: "Schemes — Admin", robots: { index: false, follow: false } };

export default function AdminSchemesPage() {
  return <SchemesManager />;
}
