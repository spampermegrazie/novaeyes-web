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

export const FinanceIcon = () => (
  <svg {...base}>
    <path d="M2 13.5h12M3.5 11V7.5M6.5 11V4.5M9.5 11V6M12.5 11V2.5" />
  </svg>
);

export const AdminsIcon = () => (
  <svg {...base}>
    <path d="M8 1.8 13.2 4v3.6c0 3-2.2 5.4-5.2 6.6-3-1.2-5.2-3.6-5.2-6.6V4L8 1.8Z" />
    <path d="m5.8 8 1.5 1.5 3-3" />
  </svg>
);

export const FormIcon = () => (
  <svg {...base}>
    <rect x="2.5" y="1.8" width="11" height="12.4" rx="1.5" />
    <path d="M5 5.5h6M5 8h6M5 10.5h3.5" />
  </svg>
);

// Filter icons for the analytics toggles.

export const AllPlatformsIcon = () => (
  <svg {...base}>
    <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1.3" />
    <rect x="9" y="2.5" width="4.5" height="4.5" rx="1.3" />
    <rect x="2.5" y="9" width="4.5" height="4.5" rx="1.3" />
    <rect x="9" y="9" width="4.5" height="4.5" rx="1.3" />
  </svg>
);

export const AllStatusesIcon = () => (
  <svg {...base}>
    <path d="M8 2.2 14 5.4 8 8.6 2 5.4Z" />
    <path d="m2 8.3 6 3.2 6-3.2" />
    <path d="m2 11.1 6 3.2 6-3.2" />
  </svg>
);

export const PendingIcon = () => (
  <svg {...base}>
    <circle cx="8" cy="8" r="6" />
    <path d="M8 4.8V8l2.2 1.5" />
  </svg>
);

export const RejectedIcon = () => (
  <svg {...base}>
    <circle cx="8" cy="8" r="6" />
    <path d="m5.9 5.9 4.2 4.2M10.1 5.9l-4.2 4.2" />
  </svg>
);

export const ApprovedIcon = () => (
  <svg {...base}>
    <circle cx="8" cy="8" r="6" />
    <path d="m5.3 8.2 1.8 1.8 3.6-3.7" />
  </svg>
);

/** A brand mark from simple-icons, drawn at the icon size in the current colour. */
export const BrandIcon = ({ path }: { path: string }) => (
  <svg viewBox="0 0 24 24" className="h-[0.95rem] w-[0.95rem]" aria-hidden>
    <path d={path} fill="currentColor" />
  </svg>
);

// Client portal navigation.

export const HomeIcon = () => (
  <svg {...base}>
    <path d="M2.5 7.2 8 2.8l5.5 4.4V13a.8.8 0 0 1-.8.8H9.8V10H6.2v3.8H3.3a.8.8 0 0 1-.8-.8Z" />
  </svg>
);

export const CampaignIcon = () => (
  <svg {...base}>
    <path d="M2.5 6.3v3.4a.8.8 0 0 0 .8.8h1.6l5.8 2.8V2.7L4.9 5.5H3.3a.8.8 0 0 0-.8.8Z" />
    <path d="M12.8 5.8a3 3 0 0 1 0 4.4" />
  </svg>
);

export const ClipsIcon = () => (
  <svg {...base}>
    <rect x="3.5" y="1.8" width="9" height="12.4" rx="2" />
    <path d="m6.8 6 2.7 2-2.7 2Z" />
  </svg>
);

export const AnalyticsIcon = () => (
  <svg {...base}>
    <path d="M2.5 13.5h11" />
    <path d="M4.5 11V8.5M8 11V4.5M11.5 11V7" />
  </svg>
);

export const DocumentIcon = () => (
  <svg {...base}>
    <path d="M4 1.8h5.2L12.5 5v8.2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2.8a1 1 0 0 1 1-1Z" />
    <path d="M9 1.8V5h3.5" />
  </svg>
);

export const ReportIcon = () => (
  <svg {...base}>
    <rect x="2.5" y="2" width="11" height="12" rx="1.6" />
    <path d="M5.2 5.5h5.6M5.2 8h5.6M5.2 10.5h3.4" />
  </svg>
);

export const KeyIcon = () => (
  <svg {...base}>
    <circle cx="5.5" cy="10.5" r="3" />
    <path d="m7.7 8.3 5.3-5.3M11 5l1.6 1.6M9.4 6.6 11 8.2" />
  </svg>
);

export const ShareIcon = () => (
  <svg {...base}>
    <path d="M6.6 9.4a3 3 0 0 0 4.2 0l2.2-2.2a3 3 0 0 0-4.2-4.2l-.9.9" />
    <path d="M9.4 6.6a3 3 0 0 0-4.2 0L3 8.8A3 3 0 0 0 7.2 13l.9-.9" />
  </svg>
);

export const CreatorsIcon = () => (
  <svg {...base}>
    <rect x="2.5" y="3" width="7" height="10" rx="1.6" />
    <path d="m5.2 6.3 2.3 1.7-2.3 1.7Z" />
    <path d="M12 5v6M14 6.5v3" />
  </svg>
);

export const LeadsIcon = () => (
  <svg {...base}>
    <path d="M2 3.5h12l-4.5 5.2v4.3l-3 1.5V8.7L2 3.5Z" />
  </svg>
);

export const CalendarIcon = () => (
  <svg {...base}>
    <rect x="2.5" y="3.5" width="11" height="10" rx="1.6" />
    <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3M5.5 9.5h1M9.5 9.5h1M5.5 11.5h1" />
  </svg>
);

export const BlogIcon = () => (
  <svg {...base}>
    <path d="M3 13.5V3.5a1 1 0 0 1 1-1h6l3 3v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
    <path d="M5.5 7.5h5M5.5 10h5M9.5 2.5V5.5h3" />
  </svg>
);

export const MailIcon = () => (
  <svg {...base}>
    <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.5" />
    <path d="m2.5 4.5 5.5 4 5.5-4" />
  </svg>
);
