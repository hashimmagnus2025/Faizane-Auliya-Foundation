import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Toaster } from "sonner";
import { verifyAdminSession } from "@/lib/admin-session";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";

/**
 * The real auth gate — independently re-verified against the backend on
 * every request (not just a cookie-presence check, which middleware.ts
 * already does as a faster UX-only pre-filter). Nothing under this route
 * group renders for an unauthenticated or deactivated admin.
 */
export default async function AdminProtectedLayout({ children }: { children: ReactNode }) {
  const admin = await verifyAdminSession();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Toaster
        position="top-right"
        richColors
        toastOptions={{
          classNames: {
            toast: "font-sans",
          },
        }}
      />
      <AdminHeader admin={admin} />
      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-neutral-200 bg-white lg:block">
          <AdminSidebar />
        </aside>
        <main id="main" className="min-w-0 flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
