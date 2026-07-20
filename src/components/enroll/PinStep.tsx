"use client";

import { KeyRound } from "lucide-react";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

const pinInputClass = `tabular h-14 w-full rounded-xl border border-line bg-white text-center font-mono text-2xl tracking-[0.5em]
  outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100`;

/**
 * The customer creates their payment PIN — the second factor that approves
 * every charge at checkout. Entered twice; verified server-side forever after.
 */
export function PinStep({ sessionId, onDone }: { sessionId: string; onDone: () => void }) {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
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
    setLoading(true);
    try {
      await api.setPin(sessionId, pin);
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Could not save the PIN. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <KeyRound className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">Create your payment PIN</h2>
          <p className="mt-0.5 text-sm text-muted">
            You'll confirm every payment with this 4-digit PIN. If you ever forget it, you can
            reset it at the counter with a code sent to your phone.
          </p>
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <div className="space-y-1.5">
        <label htmlFor="pin-1" className="block text-sm font-medium">
          Choose a PIN
        </label>
        <input
          id="pin-1"
          autoFocus
          type="password"
          inputMode="numeric"
          maxLength={4}
          placeholder="••••"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          className={pinInputClass}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="pin-2" className="block text-sm font-medium">
          Confirm your PIN
        </label>
        <input
          id="pin-2"
          type="password"
          inputMode="numeric"
          maxLength={4}
          placeholder="••••"
          value={confirmPin}
          onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
          className={pinInputClass}
        />
      </div>

      <Button type="submit" full loading={loading}>
        Save PIN
      </Button>

      <p className="text-center text-xs text-muted">
        Your PIN is stored as a one-way hash — nobody, including us, can read it.
      </p>
    </form>
  );
}
