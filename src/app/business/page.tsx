import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BusinessWizard } from "@/components/business/BusinessWizard";

export const metadata: Metadata = {
  title: "For business — BiometricLink",
  description:
    "Register your business, connect your own payment provider account, and accept face-first payments at the counter.",
};

export default function BusinessPage() {
  return (
    <>
      <SiteHeader minimal />
      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-8 sm:py-12">
        <BusinessWizard />
      </main>
      <SiteFooter />
    </>
  );
}
