"use client";

// A number on little reels, like an odometer: every digit rolls. When the number first appears its
// digits roll up from zero; when it changes (a new range, filter or chart mode) each digit rolls to
// its new value instead of jumping. It takes the number already formatted (3.2M, €1.31, 1,791, 60%),
// so any formatter works: digits roll, everything else (separators, symbols, K and M) swaps in place.
// Reels are matched from the right, so units stay aligned when the length changes.
// Screen readers get the plain text. Reduced motion turns the rolling off (globals.css).

const DIGITS = "0123456789".split("");

export function Odometer({
  value,
  intro = true,
  fast = false,
  className = "",
}: {
  value: string;
  /** Roll up from zero when it first appears. Off for values that show up mid-interaction (tooltips). */
  intro?: boolean;
  /** A quicker roll, for values that follow the pointer. */
  fast?: boolean;
  className?: string;
}) {
  const chars = value.split("");
  return (
    <span className={`inline-flex tabular-nums ${className}`}>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex">
        {chars.map((ch, i) => {
          const fromRight = chars.length - i;
          if (!/\d/.test(ch)) {
            return (
              <span key={`c${fromRight}${ch}`} className="inline-block whitespace-pre">
                {ch}
              </span>
            );
          }
          return (
            <span key={`d${fromRight}`} className="relative inline-block h-[1lh] overflow-hidden align-top">
              <span className="invisible">0</span>
              <span
                className={`${intro ? "odo-reel" : ""} absolute top-0 left-0 flex flex-col transition-transform ease-[cubic-bezier(0.22,1,0.36,1)] ${fast ? "duration-300" : "duration-700"}`}
                style={{ transform: `translateY(${-Number(ch) * 10}%)`, animationDelay: `${0.05 + Math.min(fromRight, 8) * 0.05}s` }}
              >
                {DIGITS.map((n) => (
                  <span key={n} className="block h-[1lh]">
                    {n}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
