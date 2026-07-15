import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { EnrollWizard } from "@/components/enroll/EnrollWizard";

export const metadata: Metadata = {
  title: "Enroll — BiometricLink",
  description: "Enroll your face once and pay anywhere on the BiometricLink network.",
};

export default function EnrollPage() {
  return (
    <>
      <SiteHeader minimal />
      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-8 sm:py-12">
        {/* useSearchParams (merchant prefill) requires a Suspense boundary */}
        <Suspense>
          <EnrollWizard />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
