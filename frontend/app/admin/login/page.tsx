import type { Metadata } from "next";
import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin Login — Faizane Auliya Foundation",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main id="main" className="flex min-h-screen items-center justify-center bg-ivory px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <Logo />
          <div>
            <h1 className="font-display text-h3 text-green-900">Admin Sign In</h1>
            <p className="mt-1 text-body-sm text-neutral-600">
              Faizane Auliya Foundation — staff access only.
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-7 shadow-sm">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
