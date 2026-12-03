// Review status label and dot, shared by server and client components.

export function statusLabel(s: string) {
  if (s === "approved") return "Approved";
  if (s === "rejected") return "Rejected";
  if (s === "permanently_rejected") return "Rejected for good";
  return "Pending review";
}

export function StatusDot({ status }: { status: string }) {
  const cls = status === "approved" ? "bg-accent shadow-[0_0_6px_rgb(var(--glow)/0.9)]" : status.includes("rejected") ? "bg-red-400/80" : "bg-amber-300/80";
  return <span aria-hidden className={`h-1.5 w-1.5 shrink-0 rounded-full ${cls}`} />;
}
