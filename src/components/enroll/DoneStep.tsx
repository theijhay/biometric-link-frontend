"use client";

import { BadgeCheck, ScanFace } from "lucide-react";
import Link from "next/link";

export function DoneStep({ provider }: { provider: string | null }) {
  return (
    <div className="flex flex-col items-center py-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success-50 text-success-600">
        <BadgeCheck className="h-9 w-9" aria-hidden />
      </span>
      <h2 className="mt-5 text-xl font-semibold">You're enrolled</h2>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
        Your face is now your payment method at this business
        {provider ? (
          <>
            {" "}
            — charges settle through <span className="font-medium capitalize text-ink">{provider}</span>
          </>
        ) : null}
        . At checkout, look at the terminal and confirm with your PIN.
      </p>
      <div className="mt-6 flex w-full max-w-xs flex-col gap-2">
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
        >
          <ScanFace className="h-4 w-4" aria-hidden />
          Done
        </Link>
      </div>
      <p className="mt-5 text-xs text-muted">
        Lost access or changed your mind? You can revoke your enrollment at any time and your
        biometric template is permanently deleted.
      </p>
    </div>
  );
}
