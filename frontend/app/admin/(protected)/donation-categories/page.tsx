import type { Metadata } from "next";
import { verifyAdminSession } from "@/lib/admin-session";
import { DonationCategoriesManager } from "@/components/admin/DonationCategoriesManager";

export const metadata: Metadata = {
  title: "Donation Categories — Admin",
  robots: { index: false, follow: false },
};

export default async function AdminDonationCategoriesPage() {
  const admin = await verifyAdminSession();
  return <DonationCategoriesManager isSuperadmin={admin?.role === "superadmin"} />;
}
