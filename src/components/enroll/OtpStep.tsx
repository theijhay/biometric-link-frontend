"use client";

import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import type { EnrollmentSession } from "./EnrollWizard";

export function OtpStep({
  session,
  onDone,
}: {
  session: EnrollmentSession;
  onDone: () => void;
}) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Enter the 6-digit code");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await api.verifyOtp(session.sessionId, otp);
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Verification failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <ShieldCheck className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">Verify your phone</h2>
          <p className="mt-0.5 text-sm text-muted">
            We sent a 6-digit code to <span className="font-medium text-ink">{session.otpSentTo}</span>.
          </p>
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <input
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        placeholder="••••••"
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
        aria-label="One-time code"
        className="tabular h-14 w-full rounded-xl border border-line bg-white text-center font-mono text-2xl tracking-[0.5em]
          outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
      />

      {session.devOtp && (
        <Alert tone="info">
          <span className="font-medium">Sandbox:</span> your code is{" "}
          <code className="font-mono font-semibold">{session.devOtp}</code> — SMS delivery is
          disabled outside production.
        </Alert>
      )}

      <Button type="submit" full loading={loading}>
        Verify
      </Button>
    </form>
  );
}
