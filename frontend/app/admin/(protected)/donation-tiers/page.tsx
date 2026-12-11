import type { Metadata } from "next";
import { verifyAdminSession } from "@/lib/admin-session";
import { DonationTiersManager } from "@/components/admin/DonationTiersManager";

export const metadata: Metadata = { title: "Suggested Donation Amounts — Admin", robots: { index: false, follow: false } };

export default async function AdminDonationTiersPage() {
  const admin = await verifyAdminSession();
  return <DonationTiersManager isSuperadmin={admin?.role === "superadmin"} />;
}
