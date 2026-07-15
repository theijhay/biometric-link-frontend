import { ScanFace } from "lucide-react";
import Link from "next/link";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="BiometricLink home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
        <ScanFace className="h-5 w-5" aria-hidden />
      </span>
      <span className={`text-[17px] font-semibold tracking-tight ${dark ? "text-white" : "text-ink"}`}>
        Biometric<span className="text-brand-500">Link</span>
      </span>
    </Link>
  );
}
