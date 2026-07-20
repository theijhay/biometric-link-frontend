"use client";

import { Loader2, ScanFace, ShieldCheck, Smartphone, UserPlus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "react-qr-code";
import { api, ApiError } from "@/lib/api";
import type { PosDeviceConfig } from "@/lib/types";
import { formatNaira } from "./AmountScreen";

type Step = "details" | "otp" | "pin" | "card";

const inputClass = `h-13 w-full rounded-xl border border-white/15 bg-white/5 px-4 text-[15px] text-white
  placeholder:text-white/30 outline-none transition-colors focus:border-brand-500 focus:bg-white/10`;

/**
 * Enroll & Pay: first-time customers enroll at the counter, mid-sale.
 * The face frames from the failed identify are reused; the card-link charge
 * IS the pending sale — their first purchase enrolls them.
 */
export function PosEnrollFlow({
  config,
  amountKobo,
  frames,
  onPaid,
  onCancel,
}: {
  config: PosDeviceConfig;
  amountKobo: number;
  frames: Blob[];
  onPaid: () => void;
  onCancel: () => void;
}) {
  const [step, setStep] = useState<Step>("details");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | undefined>();
  const [otpSentTo, setOtpSentTo] = useState("");
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  async function submitDetails(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !/^\S+@\S+\.\S+$/.test(email) || !/^\+?\d{7,15}$/.test(phone.replace(/[\s-]/g, ""))) {
      setError("Fill in the customer's name, a valid email, and a valid phone number.");
      return;
    }
    setBusy(true);
    setBusyLabel("Creating enrollment…");
    try {
      const res = await api.startEnrollment({
        full_name: fullName.trim(),
        email: email.trim(),
        phone_number: phone.replace(/[\s-]/g, ""),
        merchant_id: config.merchantId,
        amount_kobo: amountKobo,
      });
      setSessionId(res.session_id);
      setDevOtp(res.dev_otp);
      setOtpSentTo(res.otp_sent_to);
      setStep("otp");
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Could not start enrollment.");
    } finally {
      setBusy(false);
    }
  }

  const startPolling = useCallback(
    (sid: string) => {
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = setInterval(async () => {
        try {
          const s = await api.getSession(sid);
          if (s.status === "completed") {
            if (pollRef.current) clearInterval(pollRef.current);
            onPaid();
          } else if (s.status === "expired") {
            if (pollRef.current) clearInterval(pollRef.current);
            setError("This enrollment expired. Start the sale again.");
          }
        } catch {
          // transient poll failures are fine
        }
      }, 2500);
    },
    [onPaid],
  );

  async function submitOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionId || otp.length !== 6) {
      setError("Enter the 6-digit code from the customer's phone.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      setBusyLabel("Verifying code…");
      await api.verifyOtp(sessionId, otp);
      // the face was already captured during the identify attempt — reuse it
      setBusyLabel("Registering face…");
      await api.captureFace(sessionId, frames);
      setStep("pin");
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submitPin(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionId) return;
    if (!/^\d{4}$/.test(pin)) {
      setError("Choose a 4-digit PIN.");
      return;
    }
    if (pin !== confirmPin) {
      setError("The PINs don't match — try again.");
      setConfirmPin("");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      setBusyLabel("Saving PIN…");
      await api.setPin(sessionId, pin);
      setBusyLabel("Preparing payment…");
      const link = await api.linkProvider(sessionId);
      setRedirectUrl(link.redirect_url);
      setStep("card");
      startPolling(sessionId);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-5 pt-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-brand-200">
            <UserPlus className="h-3.5 w-3.5" aria-hidden />
            New customer · Enroll &amp; pay
          </p>
          <p className="tabular text-2xl font-semibold">{formatNaira(amountKobo)}</p>
          <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-success-600/15 px-2.5 py-1 text-[11px] font-semibold text-success-600">
            <ScanFace className="h-3.5 w-3.5" aria-hidden />
            Face captured from the scan
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Cancel enrollment"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {error && (
        <p className="rounded-xl bg-danger-600/20 px-3.5 py-2.5 text-center text-sm text-red-200" role="alert">
          {error}
        </p>
      )}

      {step === "details" && (
        <form onSubmit={submitDetails} className="flex flex-1 flex-col gap-3">
          <p className="text-sm text-white/60">
            Hand the terminal to the customer, or key in their details:
          </p>
          <input
            className={inputClass}
            placeholder="Full name"
            autoComplete="off"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <input
            className={inputClass}
            placeholder="Phone number (+234…)"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <input
            className={inputClass}
            placeholder="Email address"
            type="email"
            inputMode="email"
            autoComplete="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div className="mt-auto space-y-2.5">
            <p className="flex items-start gap-2 text-[12px] leading-relaxed text-white/40">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              By continuing, the customer consents to BiometricLink storing an encrypted face
              template to authenticate their payments. They can revoke it at any time.
            </p>
            <button
              type="submit"
              disabled={busy}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-[15px] font-semibold transition-colors hover:bg-brand-500 disabled:bg-white/10 disabled:text-white/30"
            >
              {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
              {busy ? busyLabel : "Continue"}
            </button>
          </div>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={submitOtp} className="flex flex-1 flex-col gap-4">
          <p className="text-sm text-white/60">
            We texted a code to <span className="font-medium text-white">{otpSentTo}</span>. The
            customer enters it here:
          </p>
          <input
            autoFocus
            inputMode="numeric"
            maxLength={6}
            placeholder="••••••"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            aria-label="One-time code"
            className="tabular h-16 w-full rounded-2xl border border-white/15 bg-white/5 text-center font-mono text-3xl tracking-[0.5em] text-white outline-none focus:border-brand-500"
          />
          {devOtp && (
            <p className="rounded-xl bg-brand-600/15 px-3.5 py-2.5 text-center text-sm text-brand-200">
              Sandbox: the code is <code className="font-mono font-semibold">{devOtp}</code>
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-auto flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-[15px] font-semibold transition-colors hover:bg-brand-500 disabled:bg-white/10 disabled:text-white/30"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
            {busy ? busyLabel : "Verify & continue"}
          </button>
        </form>
      )}

      {step === "pin" && (
        <form onSubmit={submitPin} className="flex flex-1 flex-col gap-4">
          <p className="text-sm text-white/60">
            Customer creates their 4-digit payment PIN — it approves every future payment:
          </p>
          <input
            autoFocus
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="Choose PIN"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            aria-label="Choose PIN"
            className="tabular h-16 w-full rounded-2xl border border-white/15 bg-white/5 text-center font-mono text-3xl tracking-[0.5em] text-white placeholder:text-base placeholder:tracking-normal placeholder:text-white/30 outline-none focus:border-brand-500"
          />
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="Confirm PIN"
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
            aria-label="Confirm PIN"
            className="tabular h-16 w-full rounded-2xl border border-white/15 bg-white/5 text-center font-mono text-3xl tracking-[0.5em] text-white placeholder:text-base placeholder:tracking-normal placeholder:text-white/30 outline-none focus:border-brand-500"
          />
          <p className="text-[12px] leading-relaxed text-white/40">
            Forgotten PINs can be reset any time at the counter with a code sent to the
            customer's phone.
          </p>
          <button
            type="submit"
            disabled={busy}
            className="mt-auto flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-[15px] font-semibold transition-colors hover:bg-brand-500 disabled:bg-white/10 disabled:text-white/30"
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
            {busy ? busyLabel : "Save PIN & continue"}
          </button>
        </form>
      )}

      {step === "card" && redirectUrl && (
        <div className="flex flex-1 flex-col items-center gap-4 text-center">
          <p className="flex items-center gap-2 text-sm text-white/60">
            <Smartphone className="h-4 w-4" aria-hidden />
            Customer scans with their phone to pay {formatNaira(amountKobo)}
          </p>
          <div className="rounded-3xl bg-white p-4">
            <QRCode value={redirectUrl} size={192} bgColor="#ffffff" fgColor="#060f1f" />
          </div>
          <p className="max-w-xs text-[12px] leading-relaxed text-white/40">
            Card details go straight to the payment provider's secure page on the customer's
            own phone — never through this terminal.
          </p>
          <div className="mt-auto flex w-full items-center justify-center gap-2 pb-2 text-sm text-white/50">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            Waiting for payment…
          </div>
        </div>
      )}
    </div>
  );
}
