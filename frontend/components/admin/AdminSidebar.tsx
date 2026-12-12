"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Info,
  HeartHandshake,
  Users,
  Images,
  MessageSquareQuote,
  HandCoins,
  Mail,
  BarChart3,
  Landmark,
  ShieldCheck,
  Eye,
  Search,
  CircleDollarSign,
  Tags,
  Settings,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, available: true },
  { label: "Home Page", href: "/admin/pages/home", icon: FileText, available: true },
  { label: "About Page", href: "/admin/pages/about", icon: Info, available: true },
  { label: "Mission & Vision", href: "/admin/pages/mission-vision", icon: Eye, available: true },
  { label: "SEO Metadata", href: "/admin/pages/seo", icon: Search, available: true },
  { label: "Activities", href: "/admin/activities", icon: HeartHandshake, available: true },
  { label: "Team", href: "/admin/team", icon: Users, available: true },
  { label: "Gallery", href: "/admin/gallery", icon: Images, available: true },
  { label: "Schemes", href: "/admin/schemes", icon: Landmark, available: true },
  { label: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote, available: true },
  { label: "Impact Stats", href: "/admin/impact-stats", icon: BarChart3, available: true },
  { label: "Donations", href: "/admin/donations", icon: HandCoins, available: true },
  { label: "Donation Tiers", href: "/admin/donation-tiers", icon: CircleDollarSign, available: true },
  { label: "Donation Categories", href: "/admin/donation-categories", icon: Tags, available: true },
  { label: "Messages", href: "/admin/messages", icon: Mail, available: true },
  { label: "General Settings", href: "/admin/pages/contact-info", icon: Settings, available: true },
  { label: "Admin Users", href: "/admin/admins", icon: ShieldCheck, available: true },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin navigation" className="flex h-full flex-col gap-1 p-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        if (!item.available) {
          return (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 rounded-md px-3 py-2.5 text-body-sm text-neutral-400"
              aria-disabled="true"
            >
              <span className="flex items-center gap-3">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                {item.label}
              </span>
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-neutral-400">
                Soon
              </span>
            </div>
          );
        }

        const active = pathname === item.href;
        return (
          <Link
            key={item.label}
            href={item.href}
            className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-body-sm font-medium transition-colors ${
              active ? "bg-green-50 text-green-800" : "text-charcoal hover:bg-neutral-100"
            }`}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
