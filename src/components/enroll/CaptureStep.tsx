"use client";

import { Camera, ImagePlus, RefreshCw, ScanFace } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useCamera } from "@/hooks/useCamera";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

const PROMPTS = ["Hold still…", "Blink naturally…", "Almost there…", "Captured"];

/**
 * Liveness capture: streams the front camera, grabs a short burst of frames
 * while prompting the user, and uploads them for server-side liveness +
 * template extraction. Falls back to photo upload where no camera exists.
 */
export function CaptureStep({
  sessionId,
  onDone,
}: {
  sessionId: string;
  onDone: () => void;
}) {
  const { videoRef, state, start, captureFrames } = useCamera();
  const [phase, setPhase] = useState<"idle" | "capturing" | "uploading" | "passed">("idle");
  const [promptIndex, setPromptIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [livenessScore, setLivenessScore] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    start();
  }, [start]);

  async function upload(frames: Blob[]) {
    setPhase("uploading");
    try {
      const res = await api.captureFace(sessionId, frames);
      setLivenessScore(res.liveness_score);
      setPhase("passed");
      setTimeout(onDone, 1200);
    } catch (err) {
      setPhase("idle");
      if (err instanceof ApiError && err.status === 422) {
        setError("We couldn't confirm a live face. Find even lighting, remove obstructions, and try again.");
      } else {
        setError(err instanceof ApiError ? err.detail : "Upload failed. Try again.");
      }
    }
  }

  async function runCapture() {
    setError(null);
    setPhase("capturing");
    try {
      // Prompt cadence matches the frame burst so the user keeps a live pose
      const timer = setInterval(
        () => setPromptIndex((i) => Math.min(i + 1, PROMPTS.length - 1)),
        400,
      );
      const frames = await captureFrames(4, 380);
      clearInterval(timer);
      setPromptIndex(0);
      await upload(frames);
    } catch {
      setPhase("idle");
      setError("Camera capture failed. Try again.");
    }
  }

  function onFilesPicked(files: FileList | null) {
    setError(null);
    if (!files || files.length < 3) {
      setError("Select at least 3 photos taken moments apart.");
      return;
    }
    upload(Array.from(files));
  }

  const cameraBlocked = state === "denied" || state === "unsupported";

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <ScanFace className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-semibold">Face scan</h2>
          <p className="mt-0.5 text-sm text-muted">
            Center your face in the frame. We check that you're really there — a photo of you
            won't work.
          </p>
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      {!cameraBlocked ? (
        <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-3xl bg-navy-950">
          {/* Mirrored preview feels natural, like a mirror */}
          <video
            ref={videoRef}
            playsInline
            muted
            className="h-full w-full -scale-x-100 object-cover"
          />
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-4 rounded-[28px] border-2 transition-colors ${
              phase === "passed"
                ? "border-success-600"
                : phase === "capturing"
                  ? "border-brand-500"
                  : "border-white/40"
            }`}
          />
          {phase === "capturing" && (
            <p className="absolute inset-x-0 bottom-4 text-center text-sm font-medium text-white drop-shadow">
              {PROMPTS[promptIndex]}
            </p>
          )}
          {phase === "passed" && livenessScore !== null && (
            <div className="absolute inset-0 flex items-center justify-center bg-navy-950/60">
              <div className="rounded-2xl bg-white px-5 py-4 text-center shadow-pop">
                <p className="text-sm font-semibold text-success-700">Liveness confirmed</p>
                <p className="tabular mt-1 text-xs text-muted">
                  score {livenessScore.toFixed(2)}
                </p>
              </div>
            </div>
          )}
          {state === "starting" && (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-white/70">
              Starting camera…
            </div>
          )}
        </div>
      ) : (
        <Alert tone="info">
          Camera unavailable{state === "denied" ? " (permission denied)" : ""}. You can upload 3+
          photos taken moments apart instead.
        </Alert>
      )}

      {!cameraBlocked ? (
        <Button
          full
          onClick={runCapture}
          loading={phase === "capturing" || phase === "uploading"}
          disabled={state !== "active" || phase === "passed"}
        >
          <Camera className="h-4 w-4" aria-hidden />
          {phase === "uploading" ? "Verifying…" : "Scan my face"}
        </Button>
      ) : (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => onFilesPicked(e.target.files)}
          />
          <Button full onClick={() => fileInputRef.current?.click()} loading={phase === "uploading"}>
            <ImagePlus className="h-4 w-4" aria-hidden />
            Upload photos
          </Button>
        </>
      )}

      {state === "denied" && (
        <button
          type="button"
          onClick={start}
          className="mx-auto flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:underline"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden />
          Retry camera access
        </button>
      )}
    </div>
  );
}
