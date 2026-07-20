"use client";

import { CheckCircle2, PartyPopper } from "lucide-react";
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
  const checklist = [
    { label: "Business registered", detail: merchant.businessName },
    {
      label: "Payment provider connected",
      detail: providerCode ?? "—",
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
          and enter that device's terminal code from the previous step — nothing else to type.
          The terminal is then ready to take face-first payments: when a face isn't
          recognized, it offers <strong>Enroll &amp; pay</strong> and the customer's first
          purchase completes their enrollment.
        </p>
      </div>

      <p className="text-center text-sm text-muted">
        Later, manage terminals, keys, and payments in your{" "}
        <a href="/business/dashboard" className="font-medium text-brand-600 hover:underline">
          business dashboard
        </a>{" "}
        — sign in with the API key you just saved.
      </p>
    </div>
  );
}
