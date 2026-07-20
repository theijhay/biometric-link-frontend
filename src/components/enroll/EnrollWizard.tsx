"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Stepper } from "@/components/ui/Stepper";
import { CaptureStep } from "./CaptureStep";
import { CardLinkStep } from "./CardLinkStep";
import { DetailsStep } from "./DetailsStep";
import { DoneStep } from "./DoneStep";
import { OtpStep } from "./OtpStep";
import { PinStep } from "./PinStep";

const STEPS = ["Details", "Verify", "Face scan", "PIN", "Link card", "Done"];

export interface EnrollmentSession {
  sessionId: string;
  otpSentTo: string;
  devOtp?: string;
}

/**
 * Client-side state machine for the enrollment flow. Each step owns its own
 * form/UI and reports completion upward; the wizard only tracks progression
 * and the session identity.
 */
export function EnrollWizard() {
  const [step, setStep] = useState(0);
  const [session, setSession] = useState<EnrollmentSession | null>(null);
  const [enrolledProvider, setEnrolledProvider] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Enroll your face</h1>
        <p className="mt-1 text-sm text-muted">
          One-time setup. Takes about two minutes.
        </p>
      </div>

      <Stepper steps={STEPS} current={step} />

      <Card className="p-5 sm:p-7">
        {step === 0 && (
          <DetailsStep
            onDone={(s) => {
              setSession(s);
              setStep(1);
            }}
          />
        )}
        {step === 1 && session && (
          <OtpStep session={session} onDone={() => setStep(2)} />
        )}
        {step === 2 && session && (
          <CaptureStep sessionId={session.sessionId} onDone={() => setStep(3)} />
        )}
        {step === 3 && session && (
          <PinStep sessionId={session.sessionId} onDone={() => setStep(4)} />
        )}
        {step === 4 && session && (
          <CardLinkStep
            sessionId={session.sessionId}
            onDone={(provider) => {
              setEnrolledProvider(provider);
              setStep(5);
            }}
          />
        )}
        {step === 5 && <DoneStep provider={enrolledProvider} />}
      </Card>
    </div>
  );
}
