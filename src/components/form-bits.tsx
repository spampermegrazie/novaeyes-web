import type { ReactNode } from "react";

// Shared by the booking calendar and the inquiry form, so every form on the site looks the same:
// a small label over an underlined field, and a blue asterisk on the ones that must be filled in.

export const INPUT =
  "w-full border-b border-white/10 bg-transparent py-3 text-base outline-none transition-colors placeholder:text-muted/50 focus:border-accent";

/** The label text. Required fields get a blue asterisk; the input's own `required` tells screen readers. */
export function LabelText({ children, required, error }: { children: ReactNode; required?: boolean; error?: boolean }) {
  return (
    <span className={`text-xs ${error ? "text-red-400" : "text-muted"}`}>
      {children}
      {required && (
        <span aria-hidden className="ml-0.5 text-accent">
          *
        </span>
      )}
    </span>
  );
}

export function Field({ label, required, error, children }: { label: string; required?: boolean; error?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <LabelText required={required} error={error}>
        {label}
      </LabelText>
      {children}
    </label>
  );
}

/** One choice out of a few, as chips. */
export function Chips({
  name,
  label,
  options,
  value,
  onChange,
  required,
  error,
  format = (o) => o,
}: {
  name: string;
  label: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  error?: boolean;
  format?: (o: string) => string;
}) {
  return (
    <fieldset>
      <legend>
        <LabelText required={required} error={error}>
          {label}
        </LabelText>
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o}
            className={`cursor-pointer rounded-full border px-4 py-2.5 font-display text-sm font-semibold tabular-nums transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
              value === o
                ? "border-accent bg-accent/15 text-fg shadow-[0_0_20px_rgb(var(--glow)/0.25)]"
                : "border-white/10 text-fg/75 hover:border-white/30 hover:text-fg"
            }`}
          >
            <input type="radio" name={name} value={o} required={required} checked={value === o} onChange={() => onChange(o)} className="sr-only" />
            {format(o)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
