"use client";

import { ArrowLeft, LifeBuoy, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CopyField } from "@/components/ui/CopyField";
import type { DashboardSession } from "./DashboardApp";

type Step = "email" | "code" | "done";

/**
 * Lost-API-key recovery. The old key can never be shown again (only a hash
 * exists server-side); a verified owner gets a fresh key and the old one
 * dies instantly — which also makes this the "my key leaked" button.
 */
export function RecoveryFlow({
  onRecovered,
  onBack,
}: {
  onRecovered: (session: DashboardSession) => void;
  onBack: () => void;
}) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [session, setSession] = useState<DashboardSession | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submitEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter the owner email you registered with.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await api.recoverStart(email.trim());
      setDevCode(res.dev_code ?? null);
      setStep("code");
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Could not start recovery.");
    } finally {
      setBusy(false);
    }
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await api.recoverComplete(email.trim(), code);
      setNewKey(res.api_key);
      setSession({
        merchantId: res.merchant_id,
        businessName: res.business_name,
        apiKey: res.api_key,
      });
      setStep("done");
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "That code is wrong or has expired. Request a new one."
          : err instanceof ApiError
            ? err.detail
            : "Recovery failed. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <LifeBuoy className="h-6 w-6" aria-hidden />
        </span>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Recover your account</h1>
        <p className="mt-1 text-sm text-muted">
          {step === "done"
            ? "Here is your new API key."
            : "We'll verify you own the business, then issue a new API key."}
        </p>
      </div>

      <Card className="p-5 sm:p-7">
        {error && (
          <div className="mb-4">
            <Alert tone="error">{error}</Alert>
          </div>
        )}

        {step === "email" && (
          <form onSubmit={submitEmail} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="rec-email" className="block text-sm font-medium">
                Owner email
              </label>
              <input
                id="rec-email"
                type="email"
                autoFocus
                autoComplete="email"
                placeholder="owner@business.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-line bg-white px-3.5 text-[15px]
                  outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
            </div>
            <Button type="submit" full loading={busy}>
              Send recovery code
            </Button>
          </form>
        )}

        {step === "code" && (
          <form onSubmit={submitCode} className="space-y-4">
            <p className="text-sm text-muted">
              If <span className="font-medium text-ink">{email}</span> is registered, a 6-digit
              code is on its way.
            </p>
            <input
              autoFocus
              inputMode="numeric"
              maxLength={6}
              placeholder="••••••"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              aria-label="Recovery code"
              className="tabular h-14 w-full rounded-xl border border-line bg-white text-center font-mono text-2xl tracking-[0.5em]
                outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
            {devCode && (
              <Alert tone="info">
                <span className="font-medium">Sandbox:</span> your code is{" "}
                <code className="font-mono font-semibold">{devCode}</code> — email delivery is
                disabled outside production.
              </Alert>
            )}
            <Button type="submit" full loading={busy}>
              Verify &amp; issue new key
            </Button>
          </form>
        )}

        {step === "done" && newKey && session && (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-warn-700/20 bg-warn-50 px-3.5 py-3 text-sm text-warn-700">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <p className="min-w-0">
                Your previous API key stopped working the moment this one was issued. Store
                the new key now — it will not be shown again.
              </p>
            </div>
            <CopyField label="New API key" value={newKey} />
            <label className="flex cursor-pointer items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={saved}
                onChange={(e) => setSaved(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-line accent-brand-600"
              />
              I've stored the new key somewhere safe.
            </label>
            <Button full disabled={!saved} onClick={() => onRecovered(session)}>
              Continue to dashboard
            </Button>
          </div>
        )}
      </Card>

      {step !== "done" && (
        <button
          type="button"
          onClick={onBack}
          className="mx-auto flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Back to sign in
        </button>
      )}
    </div>
  );
}
