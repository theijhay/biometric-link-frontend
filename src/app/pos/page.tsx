import type { Metadata, Viewport } from "next";
import { PosApp } from "@/components/pos/PosApp";

export const metadata: Metadata = {
  title: "POS Terminal — BiometricLink",
  description: "Face-first checkout terminal for BiometricLink merchants.",
};

export const viewport: Viewport = {
  themeColor: "#060f1f",
  width: "device-width",
  initialScale: 1,
  // kiosk surface: no pinch-zoom while cashiering
  maximumScale: 1,
};

export default function PosPage() {
  return <PosApp />;
}
