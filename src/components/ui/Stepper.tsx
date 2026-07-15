import { Check } from "lucide-react";
import { Fragment } from "react";

/** Compact horizontal progress indicator for multi-step flows. */
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-1.5 sm:gap-2" aria-label="Progress">
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <Fragment key={step}>
            {i > 0 && (
              <span
                className={`h-px flex-1 min-w-3 ${done || active ? "bg-brand-500" : "bg-line"}`}
                aria-hidden
              />
            )}
            <li className="flex items-center gap-1.5" aria-current={active ? "step" : undefined}>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold
                  ${done ? "bg-brand-600 text-white" : active ? "border-2 border-brand-600 bg-white text-brand-700" : "border border-line bg-white text-muted"}`}
              >
                {done ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}
              </span>
              <span
                className={`hidden text-xs font-medium sm:block ${active ? "text-ink" : "text-muted"}`}
              >
                {step}
              </span>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
