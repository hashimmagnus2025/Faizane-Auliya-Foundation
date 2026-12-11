import type { Metadata } from "next";
import { verifyAdminSession } from "@/lib/admin-session";
import { MessagesManager } from "@/components/admin/MessagesManager";

export const metadata: Metadata = { title: "Messages — Admin", robots: { index: false, follow: false } };

export default async function AdminMessagesPage() {
  const admin = await verifyAdminSession();
  return <MessagesManager isSuperadmin={admin?.role === "superadmin"} />;
}
