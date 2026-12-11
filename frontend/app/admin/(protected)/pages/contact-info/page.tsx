import type { Metadata } from "next";
import { ContactInfoManager } from "@/components/admin/ContactInfoManager";

export const metadata: Metadata = { title: "Contact Information — Admin", robots: { index: false, follow: false } };

export default function AdminContactInfoPage() {
  return <ContactInfoManager />;
}
