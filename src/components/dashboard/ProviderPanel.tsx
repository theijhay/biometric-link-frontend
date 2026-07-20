"use client";

import { Landmark, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { ProviderAccountResponse } from "@/lib/types";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { DashboardSession } from "./DashboardApp";

export function ProviderPanel({ session }: { session: DashboardSession }) {
  const [accounts, setAccounts] = useState<ProviderAccountResponse[] | null>(null);
  const [secretKey, setSecretKey] = useState("");
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .listProviderAccounts(session.merchantId, session.apiKey)
      .then(setAccounts)
      .catch(() => setAccounts([]));
  }, [session]);

  async function rotate(e: React.FormEvent) {
    e.preventDefault();
    if (secretKey.trim().length < 8) {
      setMessage({ tone: "error", text: "Enter your Paystack secret key (sk_…)." });
      return;
    }
    setMessage(null);
    setBusy(true);
    try {
      await api.setProviderAccount(session.merchantId, session.apiKey, {
        provider_code: "paystack",
        secret_key: secretKey.trim(),
      });
      setSecretKey("");
      setAccounts(await api.listProviderAccounts(session.merchantId, session.apiKey));
      setMessage({ tone: "success", text: "Paystack key verified and updated." });
    } catch (err) {
      setMessage({
        tone: "error",
        text: err instanceof ApiError ? err.detail : "Could not update the key.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Landmark className="h-4.5 w-4.5" aria-hidden />
        </span>
        <h2 className="font-semibold">Payment provider</h2>
      </div>

      <p className="mt-3 text-sm text-muted">
        {accounts === null
          ? "Loading…"
          : accounts.length === 0
            ? "No provider connected yet — payments can't run until you add your Paystack key."
            : `Connected: ${accounts.map((a) => a.provider_code).join(", ")} — settling directly to your account.`}
      </p>

      {message && (
        <div className="mt-3">
          <Alert tone={message.tone}>{message.text}</Alert>
        </div>
      )}

      <form onSubmit={rotate} className="mt-4 flex gap-2">
        <input
          type="password"
          autoComplete="off"
          value={secretKey}
          onChange={(e) => setSecretKey(e.target.value)}
          placeholder={accounts?.length ? "Rotate key: sk_live_…" : "sk_live_… or sk_test_…"}
          className="h-11 flex-1 rounded-xl border border-line bg-white px-3.5 font-mono text-[13px] outline-none
            transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
        <Button type="submit" variant="secondary" loading={busy} className="shrink-0">
          {accounts?.length ? "Rotate" : "Connect"}
        </Button>
      </form>

      <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-relaxed text-muted">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden />
        Verified with Paystack before saving, then encrypted — it is never shown again to anyone.
      </p>
    </Card>
  );
}
