"use client";

import { KeyRound, Loader2, MonitorSmartphone } from "lucide-react";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { PosDeviceConfig } from "@/lib/types";

/**
 * Terminal activation via the short single-use pairing code from the
 * business portal/dashboard — the API exchanges it for the real credentials,
 * so nobody ever types UUIDs or secrets on a till.
 */
export function SetupScreen({ onDone }: { onDone: (config: PosDeviceConfig) => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function formatCode(raw: string) {
    const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    return clean.length > 4 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = code.replace(/[^A-Z0-9]/g, "");
    if (clean.length !== 8) {
      setError("Enter the 8-character terminal code from your business portal.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await api.pairDevice(clean);
      onDone({
        merchantId: res.merchant_id,
        deviceId: res.device_id,
        deviceSecret: res.device_secret,
        label: res.device_label ?? undefined,
        businessName: res.business_name,
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Activation failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col justify-center space-y-4">
      <div className="mb-2 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600/20 text-brand-200">
          <MonitorSmartphone className="h-7 w-7" aria-hidden />
        </span>
        <h1 className="mt-4 text-xl font-semibold">Activate this terminal</h1>
        <p className="mt-1 text-sm text-white/50">
          Enter the terminal code from your business portal.
        </p>
      </div>

      {error && (
        <p className="rounded-xl bg-danger-600/15 px-3.5 py-2.5 text-sm text-red-300" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={submit} className="space-y-4">
        <input
          autoFocus
          value={code}
          onChange={(e) => setCode(formatCode(e.target.value))}
          placeholder="XXXX-XXXX"
          autoComplete="off"
          spellCheck={false}
          aria-label="Terminal code"
          className="tabular h-16 w-full rounded-2xl border border-white/15 bg-white/5 text-center font-mono text-3xl tracking-[0.3em] text-white outline-none transition-colors focus:border-brand-500"
        />
        <p className="text-center text-[12px] text-white/40">
          Codes are single-use and expire after 15 minutes. Generate a new one from your
          business dashboard any time.
        </p>
        <button
          type="submit"
          disabled={busy}
          className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3.5 text-[15px] font-semibold transition-colors hover:bg-brand-500 disabled:bg-white/10 disabled:text-white/30"
        >
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          ) : (
            <KeyRound className="h-4.5 w-4.5" aria-hidden />
          )}
          {busy ? "Activating…" : "Activate terminal"}
        </button>
      </form>
    </div>
  );
}
