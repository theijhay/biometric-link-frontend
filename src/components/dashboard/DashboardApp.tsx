"use client";

import { KeyRound, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DevicesPanel } from "./DevicesPanel";
import { ProviderPanel } from "./ProviderPanel";
import { RecoveryFlow } from "./RecoveryFlow";
import { TransactionsPanel } from "./TransactionsPanel";

const SESSION_KEY = "biolink.dashboard.session";

export interface DashboardSession {
  merchantId: string;
  businessName: string;
  handle?: string | null;
  apiKey: string;
}

/**
 * Merchant dashboard behind an API-key login. The key lives in
 * sessionStorage only (gone when the tab closes) — it is the account's
 * master credential, so we keep its footprint small.
 */
export function DashboardApp() {
  const [session, setSession] = useState<DashboardSession | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [booted, setBooted] = useState(false);
  const [recovering, setRecovering] = useState(false);

  function adoptSession(next: DashboardSession) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
    setSession(next);
    setRecovering(false);
  }

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      if (stored) setSession(JSON.parse(stored));
    } catch {
      // ignore corrupted session
    }
    setBooted(true);
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    if (apiKey.trim().length < 12) {
      setError("Enter the API key you saved at registration (blk_…).");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const me = await api.merchantMe(apiKey.trim());
      adoptSession({
        merchantId: me.merchant_id,
        businessName: me.business_name,
        handle: me.handle,
        apiKey: apiKey.trim(),
      });
      setApiKey("");
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? "That API key was not recognized. It starts with blk_ and was shown once at registration."
          : err instanceof ApiError
            ? err.detail
            : "Could not reach the server.",
      );
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
  }

  if (!booted) return null;

  if (!session && recovering) {
    return <RecoveryFlow onRecovered={adoptSession} onBack={() => setRecovering(false)} />;
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Business dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Sign in with the API key from your registration.
          </p>
        </div>
        <Card className="p-5 sm:p-7">
          <form onSubmit={login} className="space-y-4">
            {error && <Alert tone="error">{error}</Alert>}
            <div className="space-y-1.5">
              <label htmlFor="dash-key" className="block text-sm font-medium">
                API key
              </label>
              <input
                id="dash-key"
                type="password"
                autoComplete="off"
                placeholder="blk_…"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="h-11 w-full rounded-xl border border-line bg-white px-3.5 font-mono text-[14px]
                  outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
            </div>
            <Button type="submit" full loading={busy}>
              <KeyRound className="h-4 w-4" aria-hidden />
              Sign in
            </Button>
            <div className="space-y-1.5 text-center text-xs text-muted">
              <p>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setRecovering(true);
                  }}
                  className="font-medium text-brand-600 hover:underline"
                >
                  Forgot your API key?
                </button>
              </p>
              <p>
                New here?{" "}
                <a href="/business" className="font-medium text-brand-600 hover:underline">
                  Register your business
                </a>
              </p>
            </div>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{session.businessName}</h1>
          <p className="mt-0.5 text-sm text-muted">
            Business dashboard{session.handle ? ` · @${session.handle}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex h-10 items-center gap-1.5 rounded-xl border border-line px-3.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          Sign out
        </button>
      </div>

      <DevicesPanel session={session} />
      <TransactionsPanel session={session} />
      <ProviderPanel session={session} />
    </div>
  );
}
