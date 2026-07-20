"use client";

import { MonitorSmartphone, Plus } from "lucide-react";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyField } from "@/components/ui/CopyField";
import { Field } from "@/components/ui/Field";
import type { MerchantAccount, RegisteredDevice } from "./BusinessWizard";

export function DeviceStep({
  merchant,
  devices,
  onDeviceAdded,
  onDone,
}: {
  merchant: MerchantAccount;
  devices: RegisteredDevice[];
  onDeviceAdded: (d: RegisteredDevice) => void;
  onDone: () => void;
}) {
  const [label, setLabel] = useState(devices.length === 0 ? "Counter 1" : "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function addDevice(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!label.trim()) {
      setError("Give the device a name, e.g. “Counter 1”.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.registerDevice(merchant.merchantId, merchant.apiKey, {
        device_label: label.trim(),
      });
      onDeviceAdded({
        deviceId: res.device_id,
        label: res.device_label,
        secret: res.device_secret,
        pairingCode: res.pairing_code,
      });
      setLabel("");
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Could not register the device.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <MonitorSmartphone className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">Register your terminals</h2>
          <p className="mt-0.5 text-sm text-muted">
            Each counter device gets its own credentials. Only registered devices can take
            payments on your behalf.
          </p>
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      {devices.map((d) => (
        <div key={d.deviceId} className="space-y-3 rounded-2xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{d.label}</p>
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted">
              Terminal code · valid 15 min
            </span>
          </div>
          <p className="tabular rounded-xl bg-navy-950 py-3 text-center font-mono text-2xl font-semibold tracking-[0.25em] text-white">
            {d.pairingCode.slice(0, 4)}-{d.pairingCode.slice(4)}
          </p>
          <p className="text-[13px] leading-relaxed text-muted">
            On the counter device, open the terminal app at{" "}
            <a
              href="/pos"
              target="_blank"
              rel="noopener"
              className="font-semibold text-brand-600 hover:underline"
            >
              {typeof window !== "undefined" ? `${window.location.origin}/pos` : "the terminal page"}
            </a>{" "}
            and enter this code — that's the whole setup. It works once and expires in 15
            minutes; you can always generate a fresh one here or from your dashboard.
          </p>
          <details className="text-[13px] text-muted">
            <summary className="cursor-pointer font-medium text-brand-600">
              Raw credentials (for API integrations)
            </summary>
            <div className="mt-3 space-y-3">
              <CopyField label="Device ID" value={d.deviceId} />
              <CopyField label="Device secret (shown once)" value={d.secret} />
            </div>
          </details>
        </div>
      ))}

      <form onSubmit={addDevice} className="flex items-end gap-2">
        <div className="flex-1">
          <Field
            label={devices.length === 0 ? "Device name" : "Add another device"}
            placeholder="Counter 1"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary" loading={loading} className="shrink-0">
          <Plus className="h-4 w-4" aria-hidden />
          Add
        </Button>
      </form>

      <Button full disabled={devices.length === 0} onClick={onDone}>
        Continue
      </Button>
    </div>
  );
}
