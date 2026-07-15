"use client";

import { BadgeCheck, ScanFace, Timer } from "lucide-react";
import { useEffect, useState } from "react";

type Phase = "idle" | "verifying" | "paid";

/**
 * Interactive checkout mock in the landing hero. Clicking "Confirm payment"
 * plays the real POS confirmation moment — recognize → confirm → paid.
 */
export function HeroDemoCard() {
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    if (phase === "verifying") {
      const t = setTimeout(() => setPhase("paid"), 900);
      return () => clearTimeout(t);
    }
    if (phase === "paid") {
      const t = setTimeout(() => setPhase("idle"), 4000);
      return () => clearTimeout(t);
    }
  }, [phase]);

  return (
    <div className="mx-auto w-full max-w-sm lg:ml-auto">
      <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 shadow-pop backdrop-blur">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-white/50">
            The Coffee Mill · Counter 1
          </span>
          <span
            className={`flex h-2 w-2 rounded-full ${phase === "paid" ? "bg-success-600" : "bg-success-600"}`}
          />
        </div>

        <div className="mt-6 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600/20 text-brand-200">
            <ScanFace className="h-7 w-7" aria-hidden />
          </div>
          <div>
            <p className="text-sm text-white/60">Customer recognized</p>
            <p className="text-lg font-semibold text-white">Adaeze O.</p>
          </div>
          <span className="tabular ml-auto rounded-full bg-success-600/15 px-2.5 py-1 text-xs font-semibold text-success-600">
            99.2%
          </span>
        </div>

        <div className="mt-6 rounded-2xl bg-navy-950/60 p-5">
          <p className="text-xs uppercase tracking-wider text-white/40">Amount</p>
          <p className="tabular mt-1 text-3xl font-semibold text-white">₦2,500.00</p>
          <div className="mt-4 flex items-center gap-2 text-[13px] text-white/60">
            {phase === "paid" ? (
              <>
                <BadgeCheck className="h-4 w-4 text-success-600" aria-hidden />
                Paid · settled via The Coffee Mill's provider
              </>
            ) : (
              <>
                <Timer className="h-4 w-4" aria-hidden />
                Confirm with PIN to complete
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => phase === "idle" && setPhase("verifying")}
          disabled={phase !== "idle"}
          className={`mt-4 h-11 w-full rounded-xl text-sm font-semibold text-white transition-all
            ${
              phase === "paid"
                ? "bg-success-600"
                : "bg-brand-600 hover:bg-brand-500 disabled:opacity-90"
            }`}
        >
          {phase === "idle" && "Confirm payment"}
          {phase === "verifying" && "Verifying PIN…"}
          {phase === "paid" && "Payment complete ✓"}
        </button>
      </div>
    </div>
  );
}
