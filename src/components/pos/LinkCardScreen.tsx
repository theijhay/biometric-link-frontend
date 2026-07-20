"use client";

import { Loader2, RefreshCw, ScanFace, Smartphone, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "react-qr-code";
import { api, ApiError } from "@/lib/api";
import type { IdentifyFramesResponse, PosDeviceConfig } from "@/lib/types";
import { formatNaira } from "./AmountScreen";

/**
 * Recognized customer paying at a business for the first time. Their face and
 * PIN are already global, but a card authorization is scoped to each business's
 * payment account — so they link a card here once. The link charge IS this
 * sale; next visit it's just face + PIN. QR opens the provider's secure page on
 * the customer's own phone; card details never touch the terminal.
 */
export function LinkCardScreen({
  config,
  customer,
  amountKobo,
  onLinked,
  onAlreadyLinked,
  onCancel,
}: {
  config: PosDeviceConfig;
  customer: IdentifyFramesResponse;
  amountKobo: number;
  onLinked: () => void;
  /** Rare race: a link appeared meanwhile — fall back to normal PIN charge. */
  onAlreadyLinked: () => void;
  onCancel: () => void;
}) {
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const startedRef = useRef(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startPolling = useCallback(
    (sid: string) => {
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = setInterval(async () => {
        try {
          const s = await api.getSession(sid);
          if (s.status === "completed") {
            if (pollRef.current) clearInterval(pollRef.current);
            onLinked();
          } else if (s.status === "expired") {
            if (pollRef.current) clearInterval(pollRef.current);
            setError("This payment expired. Start the sale again.");
          }
        } catch {
          // transient poll failures are fine — keep polling
        }
      }, 2500);
    },
    [onLinked],
  );

  const begin = useCallback(async () => {
    if (!customer.user_id || !customer.confirmation_token) return;
    setError(null);
    try {
      const res = await api.linkCard(config, {
        user_id: customer.user_id,
        amount_kobo: amountKobo,
        confirmation_token: customer.confirmation_token,
      });
      if (res.already_linked) {
        onAlreadyLinked();
        return;
      }
      setRedirectUrl(res.redirect_url);
      if (res.session_id) startPolling(res.session_id);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail === "confirmation_expired"
            ? "The face scan expired — rescan the customer."
            : err.detail
          : "Couldn't start the card link. Try again.",
      );
    }
  }, [config, customer, amountKobo, onAlreadyLinked, startPolling]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    begin();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [begin]);

  function retry() {
    setError(null);
    setRedirectUrl(null);
    startedRef.current = true;
    begin();
  }

  return (
    <div className="flex flex-1 flex-col gap-5 pt-2">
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
        <button
          type="button"
          onClick={onCancel}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Cancel sale"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      <div className="rounded-2xl bg-brand-600/10 px-4 py-3 text-center">
        <p className="text-sm font-medium text-brand-100">First payment at {config.businessName || "this business"}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-white/50">
          Link a card once to pay {formatNaira(amountKobo)}. Next visit, it's just their face.
        </p>
      </div>

      {error ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <p className="rounded-xl bg-danger-600/20 px-3.5 py-2.5 text-sm text-red-200" role="alert">
            {error}
          </p>
          <button
            type="button"
            onClick={retry}
            className="flex items-center gap-1.5 text-sm font-medium text-brand-200 hover:underline"
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            Try again
          </button>
        </div>
      ) : redirectUrl ? (
        <div className="flex flex-1 flex-col items-center gap-4 text-center">
          <p className="flex items-center gap-2 text-sm text-white/60">
            <Smartphone className="h-4 w-4" aria-hidden />
            Customer scans with their phone to pay {formatNaira(amountKobo)}
          </p>
          <div className="rounded-3xl bg-white p-4">
            <QRCode value={redirectUrl} size={192} bgColor="#ffffff" fgColor="#060f1f" />
          </div>
          <p className="max-w-xs text-[12px] leading-relaxed text-white/40">
            Card details go straight to the payment provider's secure page on the customer's own
            phone — never through this terminal.
          </p>
          <div className="mt-auto flex w-full items-center justify-center gap-2 pb-2 text-sm text-white/50">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            Waiting for payment…
          </div>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center gap-2 text-sm text-white/50">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Preparing secure payment…
        </div>
      )}
    </div>
  );
}
