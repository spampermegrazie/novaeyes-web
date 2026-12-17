import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { backend } from "@/lib/dashboard/backend";
import { AuthShell } from "../login/auth-shell";
import { ResetForm } from "./reset-form";

// The link from the reset email. The token is in the address, so this page never sends a referrer.
export const metadata: Metadata = { title: "Set a new password", robots: { index: false }, referrer: "no-referrer" };
export const instant = false;

export default async function ResetPage({ searchParams }: PageProps<"/app/reset">) {
  await connection();
  const raw = (await searchParams).token;
  const token = typeof raw === "string" && /^[a-f0-9]{64}$/.test(raw) ? raw : "";
  let valid = false;
  if (token) {
    try {
      valid = (await backend<{ ok: boolean }>("auth/client-reset-check", { method: "POST", body: { token } })).ok;
    } catch {
      valid = false;
    }
  }

  if (!valid) {
    return (
      <AuthShell title="Link expired" lead="Reset links work once and for one hour.">
        <Link
          href="/app/forgot"
          className="mt-10 inline-block font-display text-[14px] font-semibold text-accent transition-colors hover:text-fg"
        >
          Get a new link
        </Link>
      </AuthShell>
    );
  }
  return (
    <AuthShell title="Set a new password" lead="At least 8 characters. You stay signed out everywhere until you sign in with it.">
      <ResetForm token={token} />
    </AuthShell>
  );
}
