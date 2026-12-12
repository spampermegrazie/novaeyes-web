import { ALL_SECTIONS, type ShareSection, type ShareSettings } from "./share-sections";

// Reads the share link builder's form into settings for the api. Shared by the portal and admin actions.

const RANGES = ["today", "7d", "30d", "all"] as const;

export function settingsFromForm(form: FormData): { settings?: ShareSettings; label: string | null; days: number | null; error?: string } {
  const str = (k: string) => String(form.get(k) ?? "").trim();
  const sections = form.getAll("sections").map(String).filter((s): s is ShareSection => (ALL_SECTIONS as string[]).includes(s));
  const some = str("campaign_mode") === "some";
  const ids = some ? form.getAll("campaign_ids").map(String).filter(Boolean) : null;
  const label = str("label") || null;
  const days = [7, 30, 90].includes(Number(str("days"))) ? Number(str("days")) : null;
  if (sections.length === 0) return { label, days, error: "Pick at least one thing to show." };
  if (some && (!ids || ids.length === 0)) return { label, days, error: "Pick at least one campaign, or share all of them." };
  const range = (RANGES as readonly string[]).includes(str("range")) ? (str("range") as ShareSettings["range"]) : "all";
  return {
    label,
    days,
    settings: {
      sections,
      campaign_ids: ids,
      range,
      allow_range: form.get("allow_range") === "on",
      title: str("title") || null,
      note: str("note") || null,
    },
  };
}
