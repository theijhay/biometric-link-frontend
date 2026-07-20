import {
  ArrowRight,
  Building2,
  Camera,
  FileCheck2,
  KeyRound,
  Landmark,
  Lock,
  ScanFace,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { HeroDemoCard } from "@/components/landing/HeroDemoCard";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

const steps = [
  {
    Icon: UserCheck,
    title: "First visit — enroll & pay",
    body: "No app, no sign-up in advance. A face scan and a phone code at the counter, then the customer pays that first bill on their own phone via the provider's secure page. That payment saves their card.",
  },
  {
    Icon: Camera,
    title: "Every visit after — just look",
    body: "The terminal recognizes the customer in seconds. No card, no cash, no phone, no OTP wait.",
  },
  {
    Icon: ShieldCheck,
    title: "Confirm and go",
    body: "They approve the amount with their PIN. Funds settle directly with the business's bank — we never hold the money.",
  },
];

const security = [
  {
    Icon: Lock,
    title: "Encrypted templates",
    body: "Your face is stored only as an AES-256-GCM encrypted mathematical template — never as a photo, and never recoverable as one.",
  },
  {
    Icon: ScanFace,
    title: "Liveness protected",
    body: "Every enrollment and every payment requires a live-presence check. A photo or video of you will not pass.",
  },
  {
    Icon: Landmark,
    title: "Bank-side card vault",
    body: "Card details go directly to the licensed payment processor's PCI-DSS page. Our servers never see a card number.",
  },
  {
    Icon: FileCheck2,
    title: "Immutable audit trail",
    body: "Every match attempt — successful or not — is logged for dispute resolution and NDPR compliance.",
  },
];

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-navy-950 bg-[radial-gradient(1200px_500px_at_70%_-10%,rgba(46,98,232,0.28),transparent)] text-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-brand-200">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                Built on licensed payment rails
              </p>
              <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                Pay in person with just your face.
              </h1>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/70">
                BiometricLink adds bank-grade facial authentication on top of the payment
                infrastructure businesses already use. Your customers enroll right at the counter
                on their first purchase — every visit after is just a look and a PIN.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/business"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-[15px] font-semibold text-white shadow-pop transition-colors hover:bg-brand-500"
                >
                  <Building2 className="h-4 w-4" aria-hidden />
                  Onboard your business
                </Link>
                <Link
                  href="/#how-it-works"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/10"
                >
                  See how it works
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
              <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-center sm:max-w-md sm:text-left">
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50">Checkout</dt>
                  <dd className="tabular mt-1 text-xl font-semibold">~5 sec</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50">Card data held</dt>
                  <dd className="tabular mt-1 text-xl font-semibold">Zero</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-white/50">2FA</dt>
                  <dd className="mt-1 text-xl font-semibold">Face + PIN</dd>
                </div>
              </dl>
            </div>

            {/* Interactive checkout mock — try the "Confirm payment" button */}
            <HeroDemoCard />
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="text-center text-3xl font-semibold tracking-tight">How it works</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted">
            Three steps between your customers and the fastest checkout in town.
          </p>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {steps.map(({ Icon, title, body }, i) => (
              <div key={title} className="rounded-2xl border border-line bg-white p-6 shadow-card">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Step {i + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Security */}
        <section id="security" className="border-y border-line bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="mx-auto max-w-xl text-center">
              <p className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                Security first
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight">
                Designed like a bank, not an app
              </h2>
              <p className="mt-3 text-muted">
                We are an authentication layer — not a wallet, not a processor. That boundary is
                what keeps your money and your identity safe.
              </p>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {security.map(({ Icon, title, body }) => (
                <div key={title} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-card">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Business CTA */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="overflow-hidden rounded-3xl bg-navy-900 bg-[radial-gradient(800px_300px_at_20%_-20%,rgba(46,98,232,0.35),transparent)] px-6 py-12 text-white sm:px-12">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Run a business? Turn your counter into the fastest checkout in town.
              </h2>
              <p className="mt-3 text-white/70">
                Keep your existing payment provider and settlement account. Register in minutes,
                connect your own processor key — it stays encrypted and is never shown to anyone,
                including us — and start accepting face-first payments.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/business"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[15px] font-semibold text-navy-900 transition-colors hover:bg-brand-50"
                >
                  <KeyRound className="h-4 w-4" aria-hidden />
                  Onboard your business
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
