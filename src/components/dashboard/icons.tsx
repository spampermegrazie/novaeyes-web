// Small stroke icons for the dashboard, drawn on a 16px grid.
const base = { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className: "h-full w-full", "aria-hidden": true };

export const ClientsIcon = () => (
  <svg {...base}>
    <circle cx="6" cy="5.5" r="2.5" />
    <path d="M1.5 13.5c.6-2.3 2.3-3.5 4.5-3.5s3.9 1.2 4.5 3.5" />
    <path d="M10.5 3.2a2.4 2.4 0 0 1 0 4.6M12 10.3c1.3.4 2.2 1.5 2.5 3.2" />
  </svg>
);

export const SiteIcon = () => (
  <svg {...base}>
    <circle cx="8" cy="8" r="6.5" />
    <path d="M1.5 8h13M8 1.5c1.8 1.9 2.7 4 2.7 6.5S9.8 12.6 8 14.5C6.2 12.6 5.3 10.5 5.3 8S6.2 3.4 8 1.5Z" />
  </svg>
);

export const OutIcon = () => (
  <svg {...base}>
    <path d="M6 2.5H3.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1H6M10.5 11 13.5 8l-3-3M13.5 8H6" />
  </svg>
);
