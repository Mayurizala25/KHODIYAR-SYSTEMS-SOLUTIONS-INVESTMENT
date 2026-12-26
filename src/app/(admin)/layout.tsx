import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/auth/admin";
import { AdminShell } from "@/components/layout/AdminShell";
import { PullToRefresh } from "@/components/ui/PullToRefresh";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-muted" />}>
      <PullToRefresh />
      <AdminShell adminEmail={admin.email}>{children}</AdminShell>
    </Suspense>
  );
}
