"use client";

import { MonitorSmartphone, Plus, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { DeviceListItem } from "@/lib/types";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { DashboardSession } from "./DashboardApp";

function formatCode(code: string) {
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

function lastSeen(iso: string | null) {
  if (!iso) return "never used";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "active now";
  if (mins < 60) return `seen ${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `seen ${hours} h ago`;
  return `seen ${Math.round(hours / 24)} d ago`;
}

export function DevicesPanel({ session }: { session: DashboardSession }) {
  const [devices, setDevices] = useState<DeviceListItem[] | null>(null);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [label, setLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setDevices(await api.listDevices(session.merchantId, session.apiKey));
    } catch {
      setError("Could not load devices.");
    }
  }, [session]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function newCode(deviceId: string) {
    setError(null);
    setBusyId(deviceId);
    try {
      const res = await api.regeneratePairingCode(session.merchantId, deviceId, session.apiKey);
      setCodes((c) => ({ ...c, [deviceId]: res.pairing_code }));
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Could not generate a code.");
    } finally {
      setBusyId(null);
    }
  }

  async function addDevice(e: React.FormEvent) {
    e.preventDefault();
    if (!label.trim()) return;
    setError(null);
    setBusyId("new");
    try {
      const res = await api.registerDevice(session.merchantId, session.apiKey, {
        device_label: label.trim(),
      });
      setCodes((c) => ({ ...c, [res.device_id]: res.pairing_code }));
      setLabel("");
      await refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : "Could not add the device.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <MonitorSmartphone className="h-4.5 w-4.5" aria-hidden />
        </span>
        <h2 className="font-semibold">Terminals</h2>
      </div>

      {error && (
        <div className="mt-4">
          <Alert tone="error">{error}</Alert>
        </div>
      )}

      <ul className="mt-4 divide-y divide-line">
        {devices === null && <li className="py-3 text-sm text-muted">Loading…</li>}
        {devices?.length === 0 && (
          <li className="py-3 text-sm text-muted">No terminals yet — add your first below.</li>
        )}
        {devices?.map((d) => (
          <li key={d.device_id} className="flex flex-wrap items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{d.device_label || "Terminal"}</p>
              <p className="text-xs text-muted">
                {d.status} · {lastSeen(d.last_seen_at)}
              </p>
            </div>
            {codes[d.device_id] ? (
              <div className="text-right">
                <p className="tabular rounded-lg bg-navy-950 px-3 py-1.5 font-mono text-lg font-semibold tracking-[0.2em] text-white">
                  {formatCode(codes[d.device_id])}
                </p>
                <p className="mt-1 text-[11px] text-muted">single use · 15 min</p>
              </div>
            ) : (
              <Button
                variant="secondary"
                loading={busyId === d.device_id}
                onClick={() => newCode(d.device_id)}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                New terminal code
              </Button>
            )}
          </li>
        ))}
      </ul>

      <form onSubmit={addDevice} className="mt-3 flex gap-2 border-t border-line pt-4">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="New terminal name, e.g. Counter 2"
          className="h-11 flex-1 rounded-xl border border-line bg-white px-3.5 text-sm outline-none
            transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
        <Button type="submit" variant="secondary" loading={busyId === "new"} className="shrink-0">
          <Plus className="h-4 w-4" aria-hidden />
          Add
        </Button>
      </form>

      <p className="mt-3 text-[12px] leading-relaxed text-muted">
        Generating a new code signs the old terminal out immediately — use it to move a
        terminal, or to cut off a lost one.
      </p>
    </Card>
  );
}
