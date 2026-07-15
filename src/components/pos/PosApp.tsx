"use client";

import { Settings } from "lucide-react";
import { useEffect, useState } from "react";
import type { IdentifyFramesResponse, PosDeviceConfig } from "@/lib/types";
import { AmountScreen } from "./AmountScreen";
import { CaptureScreen } from "./CaptureScreen";
import { ConfirmScreen } from "./ConfirmScreen";
import { ResultScreen, type SaleResult } from "./ResultScreen";
import { SetupScreen } from "./SetupScreen";

const CONFIG_KEY = "biolink.pos.config";

type Screen = "setup" | "amount" | "capture" | "confirm" | "result";

/**
 * The merchant terminal. One device = one config (stored on the terminal),
 * then an endless sale loop: amount → face → confirm → result.
 */
export function PosApp() {
  const [config, setConfig] = useState<PosDeviceConfig | null>(null);
  const [screen, setScreen] = useState<Screen>("setup");
  const [amountKobo, setAmountKobo] = useState(0);
  const [customer, setCustomer] = useState<IdentifyFramesResponse | null>(null);
  const [result, setResult] = useState<SaleResult | null>(null);
  const [booted, setBooted] = useState(false);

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

  function resetToSetup() {
    localStorage.removeItem(CONFIG_KEY);
    setConfig(null);
    setScreen("setup");
  }

  function newSale() {
    setAmountKobo(0);
    setCustomer(null);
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
            <p className="text-sm font-semibold">BiometricLink POS</p>
            <p className="text-[11px] uppercase tracking-wider text-white/40">
              {config?.label || (config ? "Terminal" : "Not configured")}
            </p>
          </div>
        </div>
        {config && (
          <button
            type="button"
            onClick={resetToSetup}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Terminal settings"
          >
            <Settings className="h-4.5 w-4.5" aria-hidden />
          </button>
        )}
      </header>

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
              setScreen("confirm");
            }}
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
