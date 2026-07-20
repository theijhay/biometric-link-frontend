"use client";

import { Receipt } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { MerchantTransactionItem } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import type { DashboardSession } from "./DashboardApp";

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  minimumFractionDigits: 2,
});

const statusTone: Record<string, string> = {
  authorized: "bg-success-50 text-success-700",
  pending: "bg-warn-50 text-warn-700",
  failed: "bg-danger-50 text-danger-600",
  reversed: "bg-surface text-muted",
};

export function TransactionsPanel({ session }: { session: DashboardSession }) {
  const [items, setItems] = useState<MerchantTransactionItem[] | null>(null);

  useEffect(() => {
    api
      .listMerchantTransactions(session.merchantId, session.apiKey)
      .then(setItems)
      .catch(() => setItems([]));
  }, [session]);

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Receipt className="h-4.5 w-4.5" aria-hidden />
        </span>
        <h2 className="font-semibold">Recent payments</h2>
      </div>

      {items === null ? (
        <p className="mt-4 text-sm text-muted">Loading…</p>
      ) : items.length === 0 ? (
        <p className="mt-4 text-sm text-muted">
          No payments yet. They'll appear here the moment a terminal takes one.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted">
                <th className="pb-2 font-medium">When</th>
                <th className="pb-2 font-medium">Amount</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Method</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((t) => (
                <tr key={t.reference}>
                  <td className="py-2.5 text-muted">
                    {new Date(t.created_at).toLocaleString("en-NG", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="tabular py-2.5 font-medium">{naira.format(t.amount_kobo / 100)}</td>
                  <td className="py-2.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusTone[t.status] ?? "bg-surface text-muted"}`}
                    >
                      {t.status}
                    </span>
                    {t.failure_reason && (
                      <span className="ml-1.5 text-xs text-muted">{t.failure_reason}</span>
                    )}
                  </td>
                  <td className="py-2.5 text-muted">{t.confirmation_method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
