"use client";

import { MonitorSmartphone } from "lucide-react";
import { useState } from "react";
import type { PosDeviceConfig } from "@/lib/types";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * One-time terminal provisioning with the credentials issued in the
 * business portal. Stored only in this device's localStorage.
 */
export function SetupScreen({ onDone }: { onDone: (config: PosDeviceConfig) => void }) {
  const [merchantId, setMerchantId] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [deviceSecret, setDeviceSecret] = useState("");
  const [label, setLabel] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!UUID_RE.test(merchantId.trim())) return setError("Business ID must be the UUID from your portal.");
    if (!UUID_RE.test(deviceId.trim())) return setError("Device ID must be the UUID from your portal.");
    if (deviceSecret.trim().length < 12) return setError("Enter the device secret shown when the device was registered.");
    setError(null);
    onDone({
      merchantId: merchantId.trim(),
      deviceId: deviceId.trim(),
      deviceSecret: deviceSecret.trim(),
      label: label.trim() || undefined,
    });
  }

  const inputClass =
    "h-12 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 font-mono text-sm text-white placeholder:text-white/25 outline-none transition-colors focus:border-brand-500";

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col justify-center space-y-4">
      <div className="mb-2 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600/20 text-brand-200">
          <MonitorSmartphone className="h-7 w-7" aria-hidden />
        </span>
        <h1 className="mt-4 text-xl font-semibold">Set up this terminal</h1>
        <p className="mt-1 text-sm text-white/50">
          Enter the credentials from your business portal. They stay on this device only.
        </p>
      </div>

      {error && (
        <p className="rounded-xl bg-danger-600/15 px-3.5 py-2.5 text-sm text-red-300" role="alert">
          {error}
        </p>
      )}

      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-wider text-white/50">Business ID</span>
        <input className={inputClass} value={merchantId} onChange={(e) => setMerchantId(e.target.value)} placeholder="3f2a9c1e-…" />
      </label>
      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-wider text-white/50">Device ID</span>
        <input className={inputClass} value={deviceId} onChange={(e) => setDeviceId(e.target.value)} placeholder="d901f4b2-…" />
      </label>
      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-wider text-white/50">Device secret</span>
        <input
          className={inputClass}
          type="password"
          value={deviceSecret}
          onChange={(e) => setDeviceSecret(e.target.value)}
          placeholder="blkdev_…"
          autoComplete="off"
        />
      </label>
      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-wider text-white/50">
          Counter label <span className="normal-case text-white/30">(optional)</span>
        </span>
        <input className={inputClass} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Counter 1" />
      </label>

      <button
        type="submit"
        className="mt-2 h-13 rounded-2xl bg-brand-600 py-3.5 text-[15px] font-semibold transition-colors hover:bg-brand-500"
      >
        Activate terminal
      </button>
    </form>
  );
}
