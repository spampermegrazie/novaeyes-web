import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { backend } from "@/lib/dashboard/backend";
import { dayOf } from "@/lib/booking";

// Days the booking calendar shows as closed: holidays, travel. Managed by master admins at
// /app/admin/booking, stored in the booking_blackouts table. Dates are calendar days in Andrea's
// time zone, both ends included. Cal's own booking link does not know about them.

export const OWNER_TZ = process.env.BOOKING_TZ || "Europe/Rome";

export type Blackout = { id: string; start_date: string; end_date: string; label: string | null };

export async function getBlackouts(): Promise<Blackout[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("booking-blackouts");
  try {
    return (await backend<Blackout[]>("api/booking-blackouts")) ?? [];
  } catch (err) {
    console.error("[booking] blackouts", err);
    return [];
  }
}

/** True when an instant falls on a closed day, counted in the owner's time zone. */
export function isBlackedOut(iso: string, blackouts: Blackout[]) {
  if (!blackouts.length) return false;
  const day = dayOf(iso, OWNER_TZ);
  return blackouts.some((b) => b.start_date <= day && day <= b.end_date);
}
