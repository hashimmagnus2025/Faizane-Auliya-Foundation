import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-session";
import { AdminsManager } from "@/components/admin/AdminsManager";

export const metadata: Metadata = { title: "Admin Users — Admin", robots: { index: false, follow: false } };

export default async function AdminUsersPage() {
  const admin = await verifyAdminSession();
  if (!admin || admin.role !== "superadmin") {
    redirect("/admin");
  }
  return <AdminsManager currentAdminId={admin.id} />;
}
