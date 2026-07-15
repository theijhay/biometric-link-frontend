"use client";

import { CreditCard, ExternalLink, FlaskConical, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

const POLL_MS = 2500;

/**
 * Hands the user to the provider's hosted card page (PCI boundary — card
 * details never touch our stack) and polls the session until the provider's
 * webhook confirms the card was saved. In sandbox mode (mock provider) a
 * simulate button stands in for the hosted page.
 */
export function CardLinkStep({
  sessionId,
  onDone,
}: {
  sessionId: string;
  onDone: (provider: string | null) => void;
}) {
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const initRef = useRef(false); // StrictMode double-mounts effects in dev

  const isSandbox = redirectUrl?.includes("mock.provider.local") ?? false;

  const initLink = useCallback(() => {
    setError(null);
    api
      .linkProvider(sessionId)
      .then((res) => setRedirectUrl(res.redirect_url))
      .catch((err) => {
        setError(err instanceof ApiError ? err.detail : "Could not start the card link.");
      });
  }, [sessionId]);

  useEffect(() => {
    if (!initRef.current) {
      initRef.current = true;
      initLink();
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [initLink]);

  const startPolling = useCallback(() => {
    setWaiting(true);
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const s = await api.getSession(sessionId);
        if (s.status === "completed") {
          if (pollRef.current) clearInterval(pollRef.current);
          onDone(s.enrolled_provider);
        } else if (s.status === "expired") {
          if (pollRef.current) clearInterval(pollRef.current);
          setWaiting(false);
          setError("This session expired. Please start enrollment again.");
        }
      } catch {
        // transient poll failures are fine; keep trying
      }
    }, POLL_MS);
  }, [sessionId, onDone]);

  async function simulate() {
    setSimulating(true);
    setError(null);
    try {
      await api.simulateCardLink(sessionId);
      startPolling();
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Simulation failed.");
    } finally {
      setSimulating(false);
    }
  }

  function openHostedPage() {
    if (!redirectUrl) return;
    window.open(redirectUrl, "_blank", "noopener");
    startPolling();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <CreditCard className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">Link your card</h2>
          <p className="mt-0.5 text-sm text-muted">
            You'll enter your card on your payment provider's secure page — it never touches
            BiometricLink's servers.
          </p>
        </div>
      </div>

      {error && (
        <>
          <Alert tone="error">{error}</Alert>
          <Button full variant="secondary" onClick={initLink}>
            Try again
          </Button>
        </>
      )}

      {!redirectUrl && !error && (
        <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Preparing secure card page…
        </div>
      )}

      {redirectUrl && !waiting && (
        <>
          {isSandbox ? (
            <>
              <Alert tone="info">
                <span className="font-medium">Sandbox:</span> no real provider page in this
                environment. Simulate the confirmation your bank page would send.
              </Alert>
              <Button full onClick={simulate} loading={simulating}>
                <FlaskConical className="h-4 w-4" aria-hidden />
                Simulate card confirmation
              </Button>
            </>
          ) : (
            <Button full onClick={openHostedPage}>
              <ExternalLink className="h-4 w-4" aria-hidden />
              Continue to secure card page
            </Button>
          )}
        </>
      )}

      {waiting && (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-brand-600" aria-hidden />
          <p className="text-sm font-medium">Waiting for card confirmation…</p>
          <p className="text-xs text-muted">This completes automatically — don't close this page.</p>
        </div>
      )}
    </div>
  );
}
