"use client";

import { Loader2, ScanFace, X } from "lucide-react";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { IdentifyFramesResponse, PosDeviceConfig } from "@/lib/types";
import { formatNaira } from "./AmountScreen";
import { Keypad } from "./Keypad";
import type { SaleResult } from "./ResultScreen";

const PIN_LENGTH = 4;

/**
 * The customer confirms the amount with their PIN, then the charge runs.
 * V1: PIN entry is the on-device confirmation step; server-side PIN
 * verification is a hardening item on the roadmap.
 */
export function ConfirmScreen({
  config,
  customer,
  amountKobo,
  onResult,
  onCancel,
}: {
  config: PosDeviceConfig;
  customer: IdentifyFramesResponse;
  amountKobo: number;
  onResult: (result: SaleResult) => void;
  onCancel: () => void;
}) {
  const [pin, setPin] = useState("");
  const [charging, setCharging] = useState(false);

  async function charge() {
    if (!customer.user_id || !customer.confirmation_token) return;
    setCharging(true);
    try {
      const res = await api.authorize(config, {
        user_id: customer.user_id,
        amount_kobo: amountKobo,
        confirmation_token: customer.confirmation_token,
      });
      onResult({ ok: true, reference: res.reference });
    } catch (err) {
      onResult({
        ok: false,
        reason: err instanceof ApiError ? err.detail : "network_error",
      });
    }
  }

  function pressDigit(d: string) {
    if (charging) return;
    const next = (pin + d).slice(0, PIN_LENGTH);
    setPin(next);
    if (next.length === PIN_LENGTH) charge();
  }

  return (
    <div className="flex flex-1 flex-col justify-between gap-6 pt-2">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600/20 text-brand-200">
            <ScanFace className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <p className="text-sm text-white/50">Customer recognized</p>
            <p className="text-lg font-semibold">{customer.display_name ?? "Customer"}</p>
          </div>
        </div>
        {customer.confidence != null && (
          <span className="tabular rounded-full bg-success-600/15 px-2.5 py-1 text-xs font-semibold text-success-600">
            {(customer.confidence * 100).toFixed(1)}%
          </span>
        )}
      </div>

      <div className="rounded-2xl bg-black/30 p-5 text-center">
        <p className="text-xs uppercase tracking-wider text-white/40">Confirm payment of</p>
        <p className="tabular mt-1 text-4xl font-semibold">{formatNaira(amountKobo)}</p>
        <div className="mt-5 flex items-center justify-center gap-3" aria-label="PIN entry">
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <span
              key={i}
              className={`h-3.5 w-3.5 rounded-full transition-colors ${i < pin.length ? "bg-brand-500" : "bg-white/15"}`}
            />
          ))}
        </div>
        <p className="mt-3 text-[13px] text-white/40">
          {charging ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              Charging…
            </span>
          ) : (
            "Customer enters their PIN"
          )}
        </p>
      </div>

      <div className="space-y-3">
        <Keypad onDigit={pressDigit} onBackspace={() => !charging && setPin((p) => p.slice(0, -1))} />
        <button
          type="button"
          onClick={onCancel}
          disabled={charging}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white/5 text-sm font-semibold text-white/60 transition-colors hover:bg-white/10 disabled:opacity-50"
        >
          <X className="h-4 w-4" aria-hidden />
          Cancel sale
        </button>
      </div>
    </div>
  );
}
