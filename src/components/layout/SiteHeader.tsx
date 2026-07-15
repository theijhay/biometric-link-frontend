import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

/**
 * Sticky top bar shared by all pages. On flow pages (`minimal`) the nav is
 * dropped so users stay focused on the task.
 */
export function SiteHeader({ minimal = false }: { minimal?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        {!minimal && (
          <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main">
            <Link
              href="/#how-it-works"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-ink sm:block"
            >
              How it works
            </Link>
            <Link
              href="/#security"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-ink sm:block"
            >
              Security
            </Link>
            <Link
              href="/business"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              For business
            </Link>
            <Link
              href="/enroll"
              className="inline-flex h-10 items-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
            >
              Enroll now
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
