"use client";

import { Loader2, ScanFace, Smartphone, X } from "lucide-react";
import { useState } from "react";
import { api, ApiError, AUTO_CONFIRM_FLOOR_KOBO } from "@/lib/api";
import type { IdentifyFramesResponse, PosDeviceConfig } from "@/lib/types";
import { formatNaira } from "./AmountScreen";
import { Keypad } from "./Keypad";
import type { SaleResult } from "./ResultScreen";

const PIN_LENGTH = 4;

/**
 * The customer approves the amount with their PIN, verified server-side.
 * Wrong PIN → retry without a re-scan (the face-match token survives).
 * Forgotten PIN → reset right here with an OTP to their enrolled phone.
 * Amounts under the auto-confirm floor skip the PIN (spec §6.1).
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
  const needsPin = amountKobo >= AUTO_CONFIRM_FLOOR_KOBO;

  const [view, setView] = useState<"pin" | "reset">("pin");
  const [pin, setPin] = useState("");
  const [charging, setCharging] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // reset sub-flow state
  const [resetSentTo, setResetSentTo] = useState<string | null>(null);
  const [resetDevOtp, setResetDevOtp] = useState<string | null>(null);
  const [resetOtp, setResetOtp] = useState("");
  const [newPin, setNewPin] = useState("");
  const [newPinConfirm, setNewPinConfirm] = useState("");
  const [resetBusy, setResetBusy] = useState(false);

  async function charge(pinValue?: string) {
    if (!customer.user_id || !customer.confirmation_token) return;
    setCharging(true);
    setNotice(null);
    try {
      const res = await api.authorize(config, {
        user_id: customer.user_id,
        amount_kobo: amountKobo,
        confirmation_token: customer.confirmation_token,
        pin: pinValue,
      });
      onResult({ ok: true, reference: res.reference });
    } catch (err) {
      if (err instanceof ApiError && err.detail === "pin_incorrect") {
        // the face-match token survives a wrong PIN — just retry
        setPin("");
        setNotice("Wrong PIN — try again.");
        setCharging(false);
        return;
      }
      if (err instanceof ApiError && err.detail === "pin_not_set") {
        setPin("");
        setNotice("No PIN set yet — the customer can set one now.");
        setCharging(false);
        return;
      }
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
    if (next.length === PIN_LENGTH) charge(next);
  }

  async function startReset() {
    if (!customer.user_id) return;
    setResetBusy(true);
    setNotice(null);
    try {
      const res = await api.pinResetStart(config, customer.user_id);
      setResetSentTo(res.otp_sent_to);
      setResetDevOtp(res.dev_otp ?? null);
      setView("reset");
    } catch (err) {
      setNotice(err instanceof ApiError ? err.detail : "Could not start the PIN reset.");
    } finally {
      setResetBusy(false);
    }
  }

  async function completeReset(e: React.FormEvent) {
    e.preventDefault();
    if (!customer.user_id) return;
    if (resetOtp.length !== 6 || !/^\d{4}$/.test(newPin) || newPin !== newPinConfirm) {
      setNotice("Enter the 6-digit code and matching 4-digit PINs.");
      return;
    }
    setResetBusy(true);
    setNotice(null);
    try {
      await api.pinResetComplete(config, customer.user_id, resetOtp, newPin);
      setView("pin");
      setPin("");
      setResetOtp("");
      setNewPin("");
      setNewPinConfirm("");
      setNotice("PIN updated — enter the new PIN to pay.");
    } catch (err) {
      setNotice(err instanceof ApiError ? err.detail : "Reset failed. Try again.");
    } finally {
      setResetBusy(false);
    }
  }

  const resetInputClass = `tabular h-14 w-full rounded-2xl border border-white/15 bg-white/5 text-center font-mono text-2xl
    tracking-[0.4em] text-white placeholder:text-sm placeholder:tracking-normal placeholder:text-white/30 outline-none focus:border-brand-500`;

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

      {view === "pin" ? (
        <>
          <div className="rounded-2xl bg-black/30 p-5 text-center">
            <p className="text-xs uppercase tracking-wider text-white/40">Confirm payment of</p>
            <p className="tabular mt-1 text-4xl font-semibold">{formatNaira(amountKobo)}</p>
            {needsPin && (
              <div className="mt-5 flex items-center justify-center gap-3" aria-label="PIN entry">
                {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-3.5 w-3.5 rounded-full transition-colors ${i < pin.length ? "bg-brand-500" : "bg-white/15"}`}
                  />
                ))}
              </div>
            )}
            <p className="mt-3 text-[13px] text-white/40">
              {charging ? (
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  Charging…
                </span>
              ) : needsPin ? (
                "Customer enters their PIN"
              ) : (
                "Small amount — no PIN needed"
              )}
            </p>
          </div>

          {notice && (
            <p className="rounded-xl bg-warn-700/20 px-3.5 py-2.5 text-center text-sm text-amber-200" role="alert">
              {notice}
            </p>
          )}

          <div className="space-y-3">
            {needsPin ? (
              <>
                <Keypad
                  onDigit={pressDigit}
                  onBackspace={() => !charging && setPin((p) => p.slice(0, -1))}
                />
                <button
                  type="button"
                  onClick={startReset}
                  disabled={charging || resetBusy}
                  className="mx-auto flex items-center gap-1.5 text-sm font-medium text-brand-200 hover:underline disabled:opacity-50"
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden />
                  Forgot PIN? Reset with phone
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => charge()}
                disabled={charging}
                className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-[15px] font-semibold transition-colors hover:bg-brand-500 disabled:bg-white/10 disabled:text-white/30"
              >
                {charging ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
                {charging ? "Charging…" : "Confirm payment"}
              </button>
            )}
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
        </>
      ) : (
        <form onSubmit={completeReset} className="flex flex-1 flex-col gap-3">
          <p className="text-sm text-white/60">
            We texted a code to <span className="font-medium text-white">{resetSentTo}</span>.
            The customer enters it, then chooses a new PIN:
          </p>
          <input
            autoFocus
            inputMode="numeric"
            maxLength={6}
            placeholder="6-digit code"
            value={resetOtp}
            onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ""))}
            aria-label="Reset code"
            className={resetInputClass}
          />
          {resetDevOtp && (
            <p className="rounded-xl bg-brand-600/15 px-3.5 py-2 text-center text-sm text-brand-200">
              Sandbox: the code is <code className="font-mono font-semibold">{resetDevOtp}</code>
            </p>
          )}
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="New PIN"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
            aria-label="New PIN"
            className={resetInputClass}
          />
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="Confirm new PIN"
            value={newPinConfirm}
            onChange={(e) => setNewPinConfirm(e.target.value.replace(/\D/g, ""))}
            aria-label="Confirm new PIN"
            className={resetInputClass}
          />
          {notice && (
            <p className="rounded-xl bg-warn-700/20 px-3.5 py-2 text-center text-sm text-amber-200" role="alert">
              {notice}
            </p>
          )}
          <div className="mt-auto space-y-2.5">
            <button
              type="submit"
              disabled={resetBusy}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-[15px] font-semibold transition-colors hover:bg-brand-500 disabled:bg-white/10 disabled:text-white/30"
            >
              {resetBusy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
              {resetBusy ? "Updating…" : "Set new PIN"}
            </button>
            <button
              type="button"
              onClick={() => {
                setView("pin");
                setNotice(null);
              }}
              className="flex h-11 w-full items-center justify-center rounded-2xl bg-white/5 text-sm font-semibold text-white/60 transition-colors hover:bg-white/10"
            >
              Back
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
