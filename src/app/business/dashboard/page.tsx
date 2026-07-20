import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { DashboardApp } from "@/components/dashboard/DashboardApp";

export const metadata: Metadata = {
  title: "Business dashboard — BiometricLink",
  description: "Manage your terminals, payment provider, and sales.",
};

export default function DashboardPage() {
  return (
    <>
      <SiteHeader minimal />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:py-10">
        <DashboardApp />
      </main>
      <SiteFooter />
    </>
  );
}
