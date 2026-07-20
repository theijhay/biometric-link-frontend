"use client";

import { KeyRound, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CopyField } from "@/components/ui/CopyField";
import type { MerchantAccount } from "./BusinessWizard";

export function ApiKeyStep({
  merchant,
  onDone,
}: {
  merchant: MerchantAccount;
  onDone: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <KeyRound className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">Your API credentials</h2>
          <p className="mt-0.5 text-sm text-muted">
            Welcome, <span className="font-medium text-ink">{merchant.businessName}</span>. These
            identify your business to BiometricLink.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-warn-700/20 bg-warn-50 px-3.5 py-3 text-sm text-warn-700">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p className="min-w-0">
          Your API key is shown <strong>only once</strong>. Store it in a password manager
          before continuing — if it's ever lost, you can recover access with your owner email,
          which issues a new key.
        </p>
      </div>

      <CopyField label="Business handle — your memorable ID" value={merchant.handle} />
      <CopyField label="Business ID (for API use)" value={merchant.merchantId} />
      <CopyField label="API key" value={merchant.apiKey} />

      <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-line accent-brand-600"
        />
        I've stored my API key somewhere safe.
      </label>

      <Button full disabled={!confirmed} onClick={onDone}>
        Continue
      </Button>
    </div>
  );
}
