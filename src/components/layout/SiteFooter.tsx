import { Lock } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-[13px] text-muted sm:flex-row sm:px-6">
        <p>© {new Date().getFullYear()} BiometricLink. All rights reserved.</p>
        <p className="flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" aria-hidden />
          Biometric templates encrypted with AES-256-GCM. Card details never touch our servers.
        </p>
      </div>
    </footer>
  );
}
