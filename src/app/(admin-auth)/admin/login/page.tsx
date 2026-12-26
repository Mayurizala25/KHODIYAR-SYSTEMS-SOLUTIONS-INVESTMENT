import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BRAND } from "@/config/brand";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In",
  description: `Restricted administrator sign-in for ${BRAND.name}.`,
};

interface AdminLoginPageProps {
  searchParams: Promise<{ next?: string; reason?: string }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const params = await searchParams;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#f4f5f7] via-white to-[#fbf5e9] px-4 py-10 text-brand-charcoal">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-red/5 blur-3xl" />
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white bg-brand-white shadow-xl shadow-brand-charcoal/10">
        <div className="h-1 w-full bg-gradient-to-r from-brand-red via-brand-gold to-brand-red" />

        <div className="p-7 sm:p-10">
          <BrandLogo href="/" size="sm" showTagline />

          <h1 className="mt-7 text-2xl font-extrabold tracking-tight text-brand-charcoal">
            Administrator Sign In
          </h1>
          <p className="mt-2 text-sm leading-6 text-brand-charcoal/65">
            Sign in with your verified {BRAND.name} admin account to manage
            products, inventory, and orders.
          </p>

          <AdminLoginForm
            nextPath={params.next}
            initialReason={params.reason}
          />
        </div>
      </div>

      <Link
        href="/"
        className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-brand-charcoal/70 hover:text-brand-red"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to {BRAND.name} Storefront
      </Link>
    </div>
  );
}
