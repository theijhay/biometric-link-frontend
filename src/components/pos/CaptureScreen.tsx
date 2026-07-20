"use client";

import { Camera, Loader2, RefreshCw, UserPlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useCamera } from "@/hooks/useCamera";
import type { IdentifyFramesResponse, PosDeviceConfig } from "@/lib/types";
import { formatNaira } from "./AmountScreen";

/**
 * Customer-facing moment: capture the face, identify server-side. Camera
 * only — raw frames go to the API, which scores liveness itself. There is
 * deliberately no photo-upload path: a terminal that accepts uploaded
 * pictures is a terminal that charges people who aren't there.
 */
export function CaptureScreen({
  config,
  amountKobo,
  onIdentified,
  onEnroll,
  onCancel,
}: {
  config: PosDeviceConfig;
  amountKobo: number;
  onIdentified: (customer: IdentifyFramesResponse) => void;
  /** No match → offer in-flow enrollment, reusing the captured frames. */
  onEnroll: (frames: Blob[]) => void;
  onCancel: () => void;
}) {
  const { videoRef, state, start, captureFrames } = useCamera();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [unmatchedFrames, setUnmatchedFrames] = useState<Blob[] | null>(null);

  useEffect(() => {
    start();
  }, [start]);

  async function scan() {
    setBusy(true);
    setNotice(null);
    setUnmatchedFrames(null);
    try {
      const frames = await captureFrames(4, 350);
      const res = await api.identifyFrames(config, frames);
      if (res.match) {
        onIdentified(res);
      } else {
        setUnmatchedFrames(frames);
        setNotice("Face not recognized — this customer isn't enrolled here yet.");
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        setNotice("Couldn't confirm a live face — improve lighting and retry.");
      } else if (err instanceof ApiError) {
        setNotice(err.detail);
      } else {
        setNotice("Camera capture failed. Try again.");
      }
    } finally {
      setBusy(false);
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
        <div className="rounded-2xl bg-danger-600/15 px-4 py-5 text-center text-sm text-red-200">
          This terminal's camera is unavailable
          {state === "denied" ? " (permission denied)" : ""}. Face payments require a live
          camera — check the device settings.
          <button
            type="button"
            onClick={start}
            className="mx-auto mt-3 flex items-center gap-1.5 text-white hover:underline"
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

      {unmatchedFrames && (
        <button
          type="button"
          onClick={() => onEnroll(unmatchedFrames)}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-success-600 text-[15px] font-semibold transition-colors hover:bg-success-700"
        >
          <UserPlus className="h-5 w-5" aria-hidden />
          Enroll &amp; pay — first visit
        </button>
      )}

      <button
        type="button"
        onClick={scan}
        disabled={cameraBlocked || state !== "active" || busy}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 text-[15px] font-semibold
          transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/30"
      >
        <Camera className="h-5 w-5" aria-hidden />
        Scan customer's face
      </button>
    </div>
  );
}
