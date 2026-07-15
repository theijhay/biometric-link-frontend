"use client";

import { Delete } from "lucide-react";

/** Large-touch-target numeric keypad shared by the amount and PIN screens. */
export function Keypad({
  onDigit,
  onBackspace,
  extraKey,
  onExtraKey,
}: {
  onDigit: (d: string) => void;
  onBackspace: () => void;
  /** Bottom-left key, e.g. "00" for amounts; omitted → blank space. */
  extraKey?: string;
  onExtraKey?: () => void;
}) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {keys.map((k) => (
        <KeypadButton key={k} label={k} onPress={() => onDigit(k)} />
      ))}
      {extraKey ? (
        <KeypadButton label={extraKey} onPress={() => onExtraKey?.()} />
      ) : (
        <span aria-hidden />
      )}
      <KeypadButton label="0" onPress={() => onDigit("0")} />
      <button
        type="button"
        onClick={onBackspace}
        className="flex h-16 items-center justify-center rounded-2xl bg-white/5 text-white/70 transition-colors hover:bg-white/10 active:bg-white/15"
        aria-label="Delete"
      >
        <Delete className="h-6 w-6" aria-hidden />
      </button>
    </div>
  );
}

function KeypadButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <button
      type="button"
      onClick={onPress}
      className="tabular h-16 rounded-2xl bg-white/5 text-2xl font-semibold transition-colors hover:bg-white/10 active:bg-white/15"
    >
      {label}
    </button>
  );
}
