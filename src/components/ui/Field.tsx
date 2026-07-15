"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: ReactNode;
  error?: string;
}

export function Field({ label, hint, error, className = "", ...rest }: FieldProps) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        className={`h-11 w-full rounded-xl border bg-white px-3.5 text-[15px] text-ink placeholder:text-muted/60
          outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100
          ${error ? "border-danger-600" : "border-line"} ${className}`}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      {error ? (
        <p className="text-[13px] text-danger-600">{error}</p>
      ) : hint ? (
        <p className="text-[13px] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
