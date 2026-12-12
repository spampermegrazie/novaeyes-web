import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand";

export const metadata: Metadata = { title: "Link expired" };

// Where a share link lands once it has expired or been turned off.
export default function ShareExpired() {
  return (
    <div className="flex min-h-screen flex-1 flex-col px-5 py-7 sm:px-8">
      <Link href="/" aria-label="NovaEyes" className="w-fit text-fg">
        <Logo />
      </Link>
      <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center text-center">
        <h1 className="text-[2rem] leading-tight tracking-[-0.03em]">This link no longer works</h1>
        <p className="mt-3 text-[15px] text-muted">It expired or was turned off. Ask whoever sent it for a new one.</p>
      </main>
    </div>
  );
}
