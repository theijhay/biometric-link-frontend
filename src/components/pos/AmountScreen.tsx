"use client";

import { ScanFace } from "lucide-react";
import { useState } from "react";
import { Keypad } from "./Keypad";

export function formatNaira(kobo: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

const MAX_DIGITS = 7; // ₦9,999,999 — plenty above any daily limit

/** Cashier keys the sale amount in whole naira. */
export function AmountScreen({ onCharge }: { onCharge: (amountKobo: number) => void }) {
  const [naira, setNaira] = useState("");
  const amountKobo = (parseInt(naira || "0", 10) || 0) * 100;

  function pressDigit(d: string) {
    setNaira((cur) => {
      const next = (cur + d).replace(/^0+(?=\d)/, "");
      return next.length > MAX_DIGITS ? cur : next;
    });
  }

  return (
    <div className="flex flex-1 flex-col justify-between gap-6 pt-4">
      <div className="text-center">
        <p className="text-xs uppercase tracking-wider text-white/40">Sale amount</p>
        <p className="tabular mt-2 text-5xl font-semibold">{formatNaira(amountKobo)}</p>
      </div>

      <div className="space-y-3">
        <Keypad
          onDigit={pressDigit}
          onBackspace={() => setNaira((cur) => cur.slice(0, -1))}
          extraKey="00"
          onExtraKey={() => naira && pressDigit("00")}
        />
        <button
          type="button"
          disabled={amountKobo <= 0}
          onClick={() => onCharge(amountKobo)}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-[15px] font-semibold
            transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/30"
        >
          <ScanFace className="h-5 w-5" aria-hidden />
          Charge {amountKobo > 0 ? formatNaira(amountKobo) : ""}
        </button>
      </div>
    </div>
  );
}
