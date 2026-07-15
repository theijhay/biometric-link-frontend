"use client";

import { ArrowRight, Building2 } from "lucide-react";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import type { MerchantAccount } from "./BusinessWizard";

export function RegisterStep({ onDone }: { onDone: (m: MerchantAccount) => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setFieldError("Enter your business name");
      return;
    }
    setFieldError(undefined);
    setLoading(true);
    try {
      const res = await api.registerMerchant({ business_name: name.trim() });
      onDone({
        merchantId: res.merchant_id,
        businessName: res.business_name,
        apiKey: res.api_key,
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Building2 className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">Register your business</h2>
          <p className="mt-0.5 text-sm text-muted">
            This creates your BiometricLink account and issues your API credentials.
          </p>
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <Field
        label="Business name"
        placeholder="The Coffee Mill"
        autoComplete="organization"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={fieldError}
      />

      <Button type="submit" full loading={loading}>
        Create account
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Button>
    </form>
  );
}
