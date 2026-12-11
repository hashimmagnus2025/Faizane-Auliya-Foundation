import type { Metadata } from "next";
import { verifyAdminSession } from "@/lib/admin-session";
import { DonationsManager } from "@/components/admin/DonationsManager";

export const metadata: Metadata = { title: "Donations — Admin", robots: { index: false, follow: false } };

export default async function AdminDonationsPage() {
  const admin = await verifyAdminSession();
  const isSuperadmin = admin?.role === "superadmin";
  return <DonationsManager isSuperadmin={isSuperadmin} />;
}
