"use client";

import { ArrowRight, Store } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import type { EnrollmentSession } from "./EnrollWizard";

// business handle ("coffee-mill") or canonical UUID — both are accepted
const MERCHANT_REF_RE = /^[a-z0-9][a-z0-9-]{1,63}$/i;
const PHONE_RE = /^\+?\d{7,15}$/;

export function DetailsStep({ onDone }: { onDone: (s: EnrollmentSession) => void }) {
  const params = useSearchParams();
  // Businesses hand enrollment to customers as a link/QR carrying their ID
  const merchantFromLink = params.get("merchant") ?? "";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [merchantId, setMerchantId] = useState(merchantFromLink);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function validate() {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email address";
    if (!PHONE_RE.test(phone.replace(/[\s-]/g, "")))
      next.phone = "Enter a valid phone number, e.g. +2348012345678";
    if (!MERCHANT_REF_RE.test(merchantId.trim()))
      next.merchantId = "Enter the business handle you were given, e.g. coffee-mill";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setApiError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.startEnrollment({
        full_name: fullName.trim(),
        email: email.trim(),
        phone_number: phone.replace(/[\s-]/g, ""),
        merchant_id: merchantId.trim(),
      });
      onDone({
        sessionId: res.session_id,
        otpSentTo: res.otp_sent_to,
        devOtp: res.dev_otp,
      });
    } catch (err) {
      setApiError(
        err instanceof ApiError && err.status === 404
          ? "We couldn't find that business. Double-check the code or link they gave you."
          : err instanceof ApiError
            ? err.detail
            : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {apiError && <Alert tone="error">{apiError}</Alert>}

      <Field
        label="Full name"
        placeholder="Adaeze Obi"
        autoComplete="name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        error={errors.fullName}
      />
      <Field
        label="Email address"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        inputMode="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <Field
        label="Phone number"
        type="tel"
        placeholder="+234 801 234 5678"
        autoComplete="tel"
        inputMode="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        error={errors.phone}
        hint="We'll text a one-time code to this number."
      />

      {merchantFromLink && MERCHANT_REF_RE.test(merchantFromLink) ? (
        <div className="flex items-center gap-2.5 rounded-xl bg-surface px-3.5 py-3 text-sm text-muted">
          <Store className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />
          Enrolling through the business that shared this link.
        </div>
      ) : (
        <Field
          label="Business handle"
          placeholder="e.g. coffee-mill"
          autoCapitalize="none"
          value={merchantId}
          onChange={(e) => setMerchantId(e.target.value)}
          error={errors.merchantId}
          hint="The business you're enrolling with gives you this — usually as a link or QR code."
        />
      )}

      <Button type="submit" full loading={loading}>
        Continue
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Button>

      <p className="text-center text-xs leading-relaxed text-muted">
        By continuing you consent to BiometricLink processing your facial data to authenticate
        payments. You can revoke this at any time and your data will be deleted.
      </p>
    </form>
  );
}
