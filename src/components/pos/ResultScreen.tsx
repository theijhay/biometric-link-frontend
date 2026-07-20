"use client";

import { BadgeCheck, XCircle } from "lucide-react";
import { formatNaira } from "./AmountScreen";

export interface SaleResult {
  ok: boolean;
  reference?: string;
  reason?: string;
  /** Enroll & Pay: this sale also enrolled the customer. */
  enrolled?: boolean;
  /** Link card & pay: this sale linked the customer's card at this business. */
  linked?: boolean;
}

const FRIENDLY_REASONS: Record<string, string> = {
  insufficient_funds: "The customer's bank declined — insufficient funds.",
  limit_exceeded: "The customer's daily BiometricLink limit is reached. Use another payment method.",
  velocity_exceeded: "Too many transactions for this customer in the last hour.",
  confirmation_expired: "The confirmation window expired — rescan the customer's face.",
  no_linked_payment_method:
    "The customer needs to link a card at this business — start the sale again to link and pay.",
  user_not_active: "This customer's enrollment is not active.",
  pin_locked:
    "Too many wrong PIN attempts — face payments are paused for 15 minutes. The customer can reset their PIN at the counter.",
  pin_not_set: "This customer has no payment PIN yet — they can set one at the counter.",
  network_error: "Couldn't reach BiometricLink. Check the connection and try again.",
};

export function ResultScreen({
  result,
  amountKobo,
  onNewSale,
}: {
  result: SaleResult;
  amountKobo: number;
  onNewSale: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      {result.ok ? (
        <>
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-success-600/15 text-success-600">
            <BadgeCheck className="h-14 w-14" aria-hidden />
          </span>
          <div>
            <p className="tabular text-4xl font-semibold">{formatNaira(amountKobo)}</p>
            <p className="mt-2 text-lg font-semibold text-success-600">
              {result.enrolled ? "Paid & enrolled" : result.linked ? "Paid & card linked" : "Payment complete"}
            </p>
            {(result.enrolled || result.linked) && (
              <p className="mx-auto mt-2 max-w-xs text-sm text-white/60">
                Next visit, this customer pays with just their face.
              </p>
            )}
            {result.reference && (
              <p className="tabular mt-2 font-mono text-xs text-white/40">{result.reference}</p>
            )}
          </div>
        </>
      ) : (
        <>
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-danger-600/15 text-red-400">
            <XCircle className="h-14 w-14" aria-hidden />
          </span>
          <div>
            <p className="text-lg font-semibold text-red-300">Payment failed</p>
            <p className="mx-auto mt-2 max-w-xs text-sm text-white/60">
              {FRIENDLY_REASONS[result.reason ?? ""] ?? result.reason ?? "Unknown error."}
            </p>
          </div>
        </>
      )}
      <button
        type="button"
        onClick={onNewSale}
        className="h-14 w-full max-w-xs rounded-2xl bg-brand-600 text-[15px] font-semibold transition-colors hover:bg-brand-500"
      >
        New sale
      </button>
    </div>
  );
}
