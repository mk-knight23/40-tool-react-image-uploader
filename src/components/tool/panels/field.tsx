import { useId, type ReactNode } from "react";

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  disabled?: boolean;
}

/** Labeled numeric input (label above, never placeholder-only per DESIGN_SYSTEM §7). */
export function NumberField({ label, value, onChange, min, max, suffix, disabled }: NumberFieldProps) {
  const id = useId();
  return (
    <div className="flex-1">
      <label htmlFor={id} className="text-data block text-xs text-ink-muted">
        {label}
      </label>
      <div className="mt-1 flex items-center gap-1">
        <input
          id={id}
          type="number"
          inputMode="numeric"
          value={Number.isFinite(value) ? Math.round(value) : ""}
          min={min}
          max={max}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className="text-data h-9 w-full rounded-control border border-line-strong bg-surface px-2 text-sm text-ink disabled:opacity-45"
        />
        {suffix ? <span className="text-data text-xs text-ink-faint">{suffix}</span> : null}
      </div>
    </div>
  );
}

export function PanelSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-b border-line px-4 py-4 last:border-b-0">
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}
