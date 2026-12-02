// Country flags, drawn as small SVGs (national flags are public domain). Simplified on purpose: at
// 30x20 the shapes read and the details would only be noise. They render tinted into the site blue
// (.flag-tint in globals.css) and show their true colours when their card is hovered.

type Code =
  | "united-states"
  | "united-kingdom"
  | "germany"
  | "austria"
  | "switzerland"
  | "italy"
  | "spain"
  | "france"
  | "netherlands"
  | "uae"
  | "canada"
  | "australia";

function star(cx: number, cy: number, r: number, points = 5) {
  const out: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / points) * i - Math.PI / 2;
    out.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return out.join(" ");
}

function UnionJack() {
  return (
    <g>
      <rect width="30" height="20" fill="#012169" />
      <path d="M0,0 L30,20 M30,0 L0,20" stroke="#fff" strokeWidth="4" />
      <path d="M0,0 L30,20 M30,0 L0,20" stroke="#C8102E" strokeWidth="1.3" />
      <path d="M15,0 V20 M0,10 H30" stroke="#fff" strokeWidth="6" />
      <path d="M15,0 V20 M0,10 H30" stroke="#C8102E" strokeWidth="3.4" />
    </g>
  );
}

const H = (colors: string[]) =>
  colors.map((c, i) => <rect key={i} y={(20 / colors.length) * i} width="30" height={20 / colors.length + 0.01} fill={c} />);
const V = (colors: string[]) =>
  colors.map((c, i) => <rect key={i} x={(30 / colors.length) * i} width={30 / colors.length + 0.01} height="20" fill={c} />);

function Art({ code }: { code: Code }) {
  switch (code) {
    case "united-states":
      return (
        <g>
          {Array.from({ length: 13 }, (_, i) => (
            <rect key={i} y={(20 / 13) * i} width="30" height={20 / 13 + 0.01} fill={i % 2 ? "#fff" : "#B22234"} />
          ))}
          <rect width="12.5" height={(20 / 13) * 7} fill="#3C3B6E" />
          {Array.from({ length: 5 }, (_, r) =>
            Array.from({ length: 6 }, (_, c) => <circle key={`${r}-${c}`} cx={1.2 + c * 2} cy={1.3 + r * 2.1} r="0.42" fill="#fff" />),
          )}
        </g>
      );
    case "united-kingdom":
      return <UnionJack />;
    case "germany":
      return <g>{H(["#000", "#DD0000", "#FFCE00"])}</g>;
    case "austria":
      return <g>{H(["#C8102E", "#fff", "#C8102E"])}</g>;
    case "switzerland":
      return (
        <g>
          <rect width="30" height="20" fill="#DA291C" />
          <rect x="13" y="4" width="4" height="12" fill="#fff" />
          <rect x="9" y="8" width="12" height="4" fill="#fff" />
        </g>
      );
    case "italy":
      return <g>{V(["#009246", "#fff", "#CE2B37"])}</g>;
    case "spain":
      return <g>{H(["#AA151B", "#F1BF00", "#F1BF00", "#AA151B"])}</g>;
    case "france":
      return <g>{V(["#0055A4", "#fff", "#EF4135"])}</g>;
    case "netherlands":
      return <g>{H(["#AE1C28", "#fff", "#21468B"])}</g>;
    case "uae":
      return (
        <g>
          <rect width="30" height="20" fill="#fff" />
          <rect x="7.5" width="22.5" height="6.67" fill="#009639" />
          <rect x="7.5" y="13.33" width="22.5" height="6.67" fill="#000" />
          <rect width="7.5" height="20" fill="#EF3340" />
        </g>
      );
    case "canada":
      return (
        <g>
          <rect width="30" height="20" fill="#fff" />
          <rect width="7.5" height="20" fill="#D80621" />
          <rect x="22.5" width="7.5" height="20" fill="#D80621" />
          <path
            d="M15,4.2 L16,6.2 L17.4,5.6 L17,8.4 L19,6.8 L19.4,7.9 L21,7.6 L20.4,9.4 L21.2,9.8 L18.4,12 L18.8,13 L15.6,12.6 L15.6,15.6 L14.4,15.6 L14.4,12.6 L11.2,13 L11.6,12 L8.8,9.8 L9.6,9.4 L9,7.6 L10.6,7.9 L11,6.8 L13,8.4 L12.6,5.6 L14,6.2 Z"
            fill="#D80621"
          />
        </g>
      );
    case "australia":
      return (
        <g>
          <rect width="30" height="20" fill="#012169" />
          <g transform="scale(0.5)">
            <UnionJack />
          </g>
          <polygon points={star(7.5, 15, 2.1, 7)} fill="#fff" />
          <polygon points={star(22.5, 16.6, 1.25, 7)} fill="#fff" />
          <polygon points={star(19.3, 9.6, 1.15, 7)} fill="#fff" />
          <polygon points={star(22.5, 4.2, 1.15, 7)} fill="#fff" />
          <polygon points={star(25.6, 8.6, 1.1, 7)} fill="#fff" />
          <polygon points={star(24, 11.6, 0.6)} fill="#fff" />
        </g>
      );
  }
}

const CODES = new Set<string>([
  "united-states",
  "united-kingdom",
  "germany",
  "austria",
  "switzerland",
  "italy",
  "spain",
  "france",
  "netherlands",
  "uae",
  "canada",
  "australia",
]);

/** A country flag by location slug. Decorative: the country name always sits next to it. */
export function Flag({ code, className = "h-5 w-[30px]" }: { code: string; className?: string }) {
  if (!CODES.has(code)) return null;
  return (
    <span
      aria-hidden
      className={`relative inline-block shrink-0 overflow-hidden rounded-[5px] border border-white/10 shadow-[0_0_14px_rgb(var(--glow)/0.25)] ${className}`}
    >
      <svg viewBox="0 0 30 20" preserveAspectRatio="none" className="flag-tint block h-full w-full">
        <Art code={code as Code} />
      </svg>
      {/* a little gloss, so it sits on the dark UI like the other glass elements */}
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-black/30" />
    </span>
  );
}
