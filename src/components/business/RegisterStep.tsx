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
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [emailError, setEmailError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const nameOk = Boolean(name.trim());
    const emailOk = /^\S+@\S+\.\S+$/.test(email);
    setFieldError(nameOk ? undefined : "Enter your business name");
    setEmailError(emailOk ? undefined : "Enter the owner's email address");
    if (!nameOk || !emailOk) return;
    setLoading(true);
    try {
      const res = await api.registerMerchant({
        business_name: name.trim(),
        email: email.trim(),
      });
      onDone({
        merchantId: res.merchant_id,
        businessName: res.business_name,
        handle: res.handle,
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
      <Field
        label="Owner email"
        type="email"
        placeholder="owner@business.com"
        autoComplete="email"
        inputMode="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={emailError}
        hint="Used to recover your account if you ever lose your API key."
      />

      <Button type="submit" full loading={loading}>
        Create account
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Button>

      <p className="text-center text-sm text-muted">
        Already registered?{" "}
        <a href="/business/dashboard" className="font-medium text-brand-600 hover:underline">
          Open your dashboard
        </a>
      </p>
    </form>
  );
}
