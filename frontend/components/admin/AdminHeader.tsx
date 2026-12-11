"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import type { AdminProfile } from "@/lib/admin-session";

export function AdminHeader({ admin }: { admin: AdminProfile }) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const onLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-24 items-center justify-between border-b border-neutral-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-charcoal hover:bg-neutral-100 lg:hidden"
        >
          {mobileOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
        </button>
        <Logo />
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden text-right sm:block">
          <p className="text-body-sm font-medium text-charcoal">{admin.name}</p>
          <p className="text-caption capitalize text-neutral-500">{admin.role}</p>
        </div>
        <Button variant="outline" size="sm" onClick={onLogout} disabled={loggingOut}>
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
          {loggingOut ? "Signing out…" : "Logout"}
        </Button>
      </div>

      {mobileOpen ? (
        <div className="absolute left-0 top-16 w-full border-b border-neutral-200 bg-white shadow-md lg:hidden">
          <AdminSidebar />
        </div>
      ) : null}
    </header>
  );
}
