import type { Metadata } from "next";
import { verifyAdminSession } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: "Dashboard — Admin",
  robots: { index: false, follow: false },
};

const placeholderCards = [
  { label: "Donation totals", note: "Arrives with the Donations module (Phase 6)." },
  { label: "Recent donations", note: "Arrives with the Donations module (Phase 6)." },
  { label: "Recent contact messages", note: "Arrives with the Messages module (Phase 5)." },
  { label: "Content overview", note: "Arrives with the content-management modules (Phase 4)." },
];

export default async function AdminDashboardPage() {
  const admin = await verifyAdminSession();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-h2 text-green-900">Dashboard</h1>
        <p className="mt-1 text-body-sm text-neutral-600">
          Welcome back{admin?.name ? `, ${admin.name}` : ""}. This overview will populate as later phases add
          content, donations, and messages.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {placeholderCards.map((card) => (
          <div
            key={card.label}
            className="flex h-full flex-col gap-2 rounded-xl border border-dashed border-neutral-300 bg-white p-6"
          >
            <span className="overline">{card.label}</span>
            <p className="text-body-sm text-neutral-500">{card.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
