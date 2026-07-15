"use client";

import { CheckCircle2, ExternalLink, PartyPopper } from "lucide-react";
import { CopyField } from "@/components/ui/CopyField";
import type { MerchantAccount, RegisteredDevice } from "./BusinessWizard";

export function SummaryStep({
  merchant,
  providerCode,
  devices,
}: {
  merchant: MerchantAccount;
  providerCode: string | null;
  devices: RegisteredDevice[];
}) {
  const enrollUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/enroll?merchant=${merchant.merchantId}`
      : "";

  const checklist = [
    { label: "Business registered", detail: merchant.businessName },
    {
      label: "Payment provider connected",
      detail: providerCode === "mock" ? "Sandbox" : (providerCode ?? "—"),
    },
    {
      label: `${devices.length} device${devices.length === 1 ? "" : "s"} registered`,
      detail: devices.map((d) => d.label).join(", "),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center pt-2 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-600">
          <PartyPopper className="h-7 w-7" aria-hidden />
        </span>
        <h2 className="mt-4 text-xl font-semibold">You're live</h2>
        <p className="mt-1 max-w-sm text-sm text-muted">
          {merchant.businessName} can now enroll customers and accept face-first payments.
        </p>
      </div>

      <ul className="space-y-2.5">
        {checklist.map(({ label, detail }) => (
          <li key={label} className="flex items-start gap-2.5 text-sm">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-600" aria-hidden />
            <span>
              <span className="font-medium">{label}</span>
              {detail && <span className="text-muted"> — {detail}</span>}
            </span>
          </li>
        ))}
      </ul>

      <div className="space-y-2 rounded-2xl border border-line bg-surface p-4">
        <p className="text-sm font-semibold">Activate your terminal{devices.length === 1 ? "" : "s"}</p>
        <p className="text-[13px] leading-relaxed text-muted">
          On each counter device, open{" "}
          <a
            href="/pos"
            target="_blank"
            rel="noopener"
            className="font-semibold text-brand-600 hover:underline"
          >
            {typeof window !== "undefined" ? `${window.location.origin}/pos` : "/pos"}
          </a>{" "}
          and enter your Business ID plus that device's ID and secret from the previous step.
          The terminal is then ready to take face-first payments.
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-brand-200 bg-brand-50 p-4">
        <p className="text-sm font-semibold text-brand-800">Your customer enrollment link</p>
        <p className="text-[13px] leading-relaxed text-brand-700">
          Share this link (or print it as a QR code at your counter). Customers who enroll
          through it are automatically connected to your business.
        </p>
        <CopyField label="Enrollment link" value={enrollUrl} />
        <a
          href={enrollUrl}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline"
        >
          Open enrollment page
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>
    </div>
  );
}
