"use client";

import { Camera, ImagePlus, Loader2, RefreshCw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useCamera } from "@/hooks/useCamera";
import type { IdentifyFramesResponse, PosDeviceConfig } from "@/lib/types";
import { formatNaira } from "./AmountScreen";

/**
 * Customer-facing moment: capture the face, identify server-side. Raw frames
 * go to the API — the terminal never scores its own liveness.
 */
export function CaptureScreen({
  config,
  amountKobo,
  onIdentified,
  onCancel,
}: {
  config: PosDeviceConfig;
  amountKobo: number;
  onIdentified: (customer: IdentifyFramesResponse) => void;
  onCancel: () => void;
}) {
  const { videoRef, state, start, captureFrames } = useCamera();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    start();
  }, [start]);

  async function identify(frames: Blob[]) {
    setBusy(true);
    setNotice(null);
    try {
      const res = await api.identifyFrames(config, frames);
      if (res.match) {
        onIdentified(res);
      } else {
        setNotice("Face not recognized. The customer may not be enrolled here — try again or take another payment method.");
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        setNotice("Couldn't confirm a live face — improve lighting and retry.");
      } else {
        setNotice(err instanceof ApiError ? err.detail : "Something went wrong. Try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function scan() {
    try {
      const frames = await captureFrames(4, 350);
      await identify(frames);
    } catch {
      setNotice("Camera capture failed. Try again.");
    }
  }

  const cameraBlocked = state === "denied" || state === "unsupported";

  return (
    <div className="flex flex-1 flex-col gap-5 pt-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-white/40">Charging</p>
          <p className="tabular text-2xl font-semibold">{formatNaira(amountKobo)}</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Cancel sale"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {!cameraBlocked ? (
        <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-3xl bg-black/40">
          <video ref={videoRef} playsInline muted className="h-full w-full -scale-x-100 object-cover" />
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-4 rounded-[28px] border-2 ${busy ? "border-brand-500" : "border-white/30"}`}
          />
          {state === "starting" && (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-white/60">
              Starting camera…
            </div>
          )}
          {busy && (
            <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2 text-sm font-medium">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Identifying…
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-white/5 px-4 py-5 text-center text-sm text-white/60">
          Camera unavailable{state === "denied" ? " (permission denied)" : ""} — upload 3+ photos
          of the customer instead.
          <button
            type="button"
            onClick={start}
            className="mx-auto mt-3 flex items-center gap-1.5 text-brand-200 hover:underline"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />
            Retry camera
          </button>
        </div>
      )}

      {notice && (
        <p className="rounded-xl bg-warn-700/20 px-3.5 py-2.5 text-center text-sm text-amber-200" role="alert">
          {notice}
        </p>
      )}

      {!cameraBlocked ? (
        <button
          type="button"
          onClick={scan}
          disabled={state !== "active" || busy}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-[15px] font-semibold
            transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/30"
        >
          <Camera className="h-5 w-5" aria-hidden />
          Scan customer's face
        </button>
      ) : (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              const files = e.target.files;
              if (!files || files.length < 3) {
                setNotice("Select at least 3 photos taken moments apart.");
                return;
              }
              identify(Array.from(files));
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-[15px] font-semibold transition-colors hover:bg-brand-500 disabled:bg-white/10 disabled:text-white/30"
          >
            <ImagePlus className="h-5 w-5" aria-hidden />
            Upload photos
          </button>
        </>
      )}
    </div>
  );
}
