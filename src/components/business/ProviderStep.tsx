"use client";

import { Eye, EyeOff, Landmark, Lock } from "lucide-react";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import type { MerchantAccount } from "./BusinessWizard";

const PROVIDERS = [
  { code: "paystack", label: "Paystack", hint: "sk_live_… or sk_test_… from your Paystack dashboard" },
];

/**
 * The merchant connects their own PSP secret key. It is sent once over TLS,
 * stored AES-256-GCM encrypted, and no endpoint ever returns it — nobody,
 * including BiometricLink staff, sees it again.
 */
export function ProviderStep({
  merchant,
  onDone,
}: {
  merchant: MerchantAccount;
  onDone: (code: string) => void;
}) {
  const [provider, setProvider] = useState(PROVIDERS[0]);
  const [secretKey, setSecretKey] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (secretKey.trim().length < 8) {
      setError("Enter your provider secret key (at least 8 characters).");
      return;
    }
    if (provider.code === "paystack" && !secretKey.trim().startsWith("sk_")) {
      setError("That looks like the wrong key — Paystack secret keys start with sk_ (not pk_).");
      return;
    }
    setLoading(true);
    try {
      await api.setProviderAccount(merchant.merchantId, merchant.apiKey, {
        provider_code: provider.code,
        secret_key: secretKey.trim(),
      });
      onDone(provider.code);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Could not save the key. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Landmark className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">Connect your payment provider</h2>
          <p className="mt-0.5 text-sm text-muted">
            Payments settle directly into your own account — BiometricLink never holds funds.
          </p>
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <div className="space-y-1.5">
        <span className="block text-sm font-medium">Provider</span>
        <div className="grid gap-2" role="radiogroup" aria-label="Payment provider">
          {PROVIDERS.map((p) => (
            <button
              key={p.code}
              type="button"
              role="radio"
              aria-checked={provider.code === p.code}
              onClick={() => setProvider(p)}
              className={`h-11 rounded-xl border text-sm font-semibold transition-colors ${
                provider.code === p.code
                  ? "border-brand-600 bg-brand-50 text-brand-700"
                  : "border-line bg-white text-muted hover:border-brand-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p className="text-[13px] text-muted">More providers (e.g. Flutterwave) arrive in V2.</p>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="psp-key" className="block text-sm font-medium">
          Secret key
        </label>
        <div className="relative">
          <input
            id="psp-key"
            type={show ? "text" : "password"}
            placeholder={provider.code === "paystack" ? "sk_live_…" : "your-sandbox-key"}
            autoComplete="off"
            spellCheck={false}
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            className="h-11 w-full rounded-xl border border-line bg-white px-3.5 pr-11 font-mono text-[14px]
              outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-ink"
            aria-label={show ? "Hide key" : "Show key"}
          >
            {show ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          </button>
        </div>
        <p className="text-[13px] text-muted">{provider.hint}</p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl bg-surface px-3.5 py-3 text-[13px] leading-relaxed text-muted">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
        Your key is encrypted (AES-256-GCM) the moment it arrives and is never displayed again —
        to anyone, including us. You can rotate it here any time.
      </div>

      <Button type="submit" full loading={loading}>
        Save securely
      </Button>
    </form>
  );
}
