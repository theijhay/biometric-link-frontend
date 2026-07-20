"use client";

import { LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import type { IdentifyFramesResponse, PosDeviceConfig } from "@/lib/types";
import { AmountScreen } from "./AmountScreen";
import { CaptureScreen } from "./CaptureScreen";
import { ConfirmScreen } from "./ConfirmScreen";
import { LinkCardScreen } from "./LinkCardScreen";
import { PosEnrollFlow } from "./PosEnrollFlow";
import { ResultScreen, type SaleResult } from "./ResultScreen";
import { SetupScreen } from "./SetupScreen";

const CONFIG_KEY = "biolink.pos.config";

type Screen = "setup" | "amount" | "capture" | "confirm" | "link" | "enroll" | "result";

/**
 * The merchant terminal. One device = one config (stored on the terminal),
 * then an endless sale loop: amount → face → confirm → result.
 */
export function PosApp() {
  const [config, setConfig] = useState<PosDeviceConfig | null>(null);
  const [screen, setScreen] = useState<Screen>("setup");
  const [amountKobo, setAmountKobo] = useState(0);
  const [customer, setCustomer] = useState<IdentifyFramesResponse | null>(null);
  const [enrollFrames, setEnrollFrames] = useState<Blob[] | null>(null);
  const [result, setResult] = useState<SaleResult | null>(null);
  const [booted, setBooted] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CONFIG_KEY);
      if (stored) {
        setConfig(JSON.parse(stored));
        setScreen("amount");
      }
    } catch {
      // corrupted config → fall through to setup
    }
    setBooted(true);
  }, []);

  function saveConfig(next: PosDeviceConfig) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
    setConfig(next);
    setScreen("amount");
  }

  function deactivate() {
    localStorage.removeItem(CONFIG_KEY);
    setConfig(null);
    setConfirmDeactivate(false);
    setScreen("setup");
  }

  function newSale() {
    setAmountKobo(0);
    setCustomer(null);
    setEnrollFrames(null);
    setResult(null);
    setScreen("amount");
  }

  if (!booted) return <div className="min-h-screen bg-navy-950" />;

  return (
    <div className="flex min-h-screen flex-col bg-navy-950 bg-[radial-gradient(1000px_400px_at_50%_-10%,rgba(46,98,232,0.18),transparent)] text-white">
      <header className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold">
            B
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">
              {config?.businessName || "BiometricLink POS"}
            </p>
            <p className="text-[11px] uppercase tracking-wider text-white/40">
              {config?.label || (config ? "Terminal" : "Not configured")}
            </p>
          </div>
        </div>
        {config && (
          <button
            type="button"
            onClick={() => setConfirmDeactivate(true)}
            className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-medium text-white/40 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Deactivate terminal"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            Deactivate
          </button>
        )}
      </header>

      {confirmDeactivate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-6 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-navy-900 p-6 text-center shadow-pop">
            <h2 className="text-lg font-semibold">Deactivate this terminal?</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Its credentials are removed from this device and it stops taking payments. To
              reactivate, generate a new terminal code from your business portal.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeactivate(false)}
                className="h-12 rounded-xl border border-white/15 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={deactivate}
                className="h-12 rounded-xl bg-danger-600 text-sm font-semibold text-white transition-colors hover:bg-danger-600/80"
              >
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-6">
        {screen === "setup" && <SetupScreen onDone={saveConfig} />}
        {screen === "amount" && config && (
          <AmountScreen
            onCharge={(kobo) => {
              setAmountKobo(kobo);
              setScreen("capture");
            }}
          />
        )}
        {screen === "capture" && config && (
          <CaptureScreen
            config={config}
            amountKobo={amountKobo}
            onIdentified={(c) => {
              setCustomer(c);
              // Recognized here before → PIN charge. Recognized but no card
              // linked at this business yet → one-time "link card & pay".
              setScreen(c.card_linked === false ? "link" : "confirm");
            }}
            onEnroll={(frames) => {
              setEnrollFrames(frames);
              setScreen("enroll");
            }}
            onCancel={newSale}
          />
        )}
        {screen === "enroll" && config && enrollFrames && (
          <PosEnrollFlow
            config={config}
            amountKobo={amountKobo}
            frames={enrollFrames}
            onPaid={() => {
              setResult({ ok: true, enrolled: true });
              setScreen("result");
            }}
            onCancel={newSale}
          />
        )}
        {screen === "link" && config && customer && (
          <LinkCardScreen
            config={config}
            customer={customer}
            amountKobo={amountKobo}
            onLinked={() => {
              setResult({ ok: true, linked: true });
              setScreen("result");
            }}
            onAlreadyLinked={() => setScreen("confirm")}
            onCancel={newSale}
          />
        )}
        {screen === "confirm" && config && customer && (
          <ConfirmScreen
            config={config}
            customer={customer}
            amountKobo={amountKobo}
            onResult={(r) => {
              setResult(r);
              setScreen("result");
            }}
            onCancel={newSale}
          />
        )}
        {screen === "result" && result && (
          <ResultScreen result={result} amountKobo={amountKobo} onNewSale={newSale} />
        )}
      </main>
    </div>
  );
}
