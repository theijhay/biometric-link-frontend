"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Stepper } from "@/components/ui/Stepper";
import { ApiKeyStep } from "./ApiKeyStep";
import { DeviceStep } from "./DeviceStep";
import { ProviderStep } from "./ProviderStep";
import { RegisterStep } from "./RegisterStep";
import { SummaryStep } from "./SummaryStep";

const STEPS = ["Register", "API key", "Provider", "Devices", "Go live"];

export interface MerchantAccount {
  merchantId: string;
  businessName: string;
  /** Memorable public identifier, e.g. "coffee-mill". */
  handle: string;
  apiKey: string;
}

export interface RegisteredDevice {
  deviceId: string;
  label: string;
  secret: string;
  /** Short single-use terminal activation code (15-min TTL). */
  pairingCode: string;
}

/**
 * Merchant self-onboarding. Credentials (API key, device secrets) exist only
 * in this component's memory and are shown exactly once — nothing is
 * persisted client-side.
 */
export function BusinessWizard() {
  const [step, setStep] = useState(0);
  const [merchant, setMerchant] = useState<MerchantAccount | null>(null);
  const [providerCode, setProviderCode] = useState<string | null>(null);
  const [devices, setDevices] = useState<RegisteredDevice[]>([]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Business onboarding</h1>
        <p className="mt-1 text-sm text-muted">
          Keep your provider and settlement account — we only add the face.
        </p>
      </div>

      <Stepper steps={STEPS} current={step} />

      <Card className="p-5 sm:p-7">
        {step === 0 && (
          <RegisterStep
            onDone={(m) => {
              setMerchant(m);
              setStep(1);
            }}
          />
        )}
        {step === 1 && merchant && <ApiKeyStep merchant={merchant} onDone={() => setStep(2)} />}
        {step === 2 && merchant && (
          <ProviderStep
            merchant={merchant}
            onDone={(code) => {
              setProviderCode(code);
              setStep(3);
            }}
          />
        )}
        {step === 3 && merchant && (
          <DeviceStep
            merchant={merchant}
            devices={devices}
            onDeviceAdded={(d) => setDevices((prev) => [...prev, d])}
            onDone={() => setStep(4)}
          />
        )}
        {step === 4 && merchant && (
          <SummaryStep merchant={merchant} providerCode={providerCode} devices={devices} />
        )}
      </Card>
    </div>
  );
}
