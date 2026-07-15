"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CameraState = "idle" | "starting" | "active" | "denied" | "unsupported";

/**
 * Front-camera preview + burst frame capture for the enrollment
 * liveness challenge. Frames are JPEG blobs ready for multipart upload.
 */
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<CameraState>("idle");

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setState("idle");
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setState("unsupported");
      return;
    }
    setState("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setState("active");
    } catch {
      setState("denied");
    }
  }, []);

  /** Grabs `count` frames, `intervalMs` apart, from the live preview. */
  const captureFrames = useCallback(async (count = 4, intervalMs = 350): Promise<Blob[]> => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) throw new Error("Camera is not ready");

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");

    const frames: Blob[] = [];
    for (let i = 0; i < count; i++) {
      ctx.drawImage(video, 0, 0);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9),
      );
      if (!blob) throw new Error("Frame capture failed");
      frames.push(blob);
      if (i < count - 1) await new Promise((r) => setTimeout(r, intervalMs));
    }
    return frames;
  }, []);

  useEffect(() => stop, [stop]);

  return { videoRef, state, start, stop, captureFrames };
}
