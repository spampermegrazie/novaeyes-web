import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand";

export const metadata: Metadata = { title: "Link expired" };

// Where a share link lands once it has expired or been turned off.
export default function ShareExpired() {
  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <header className="mx-auto w-full max-w-[72rem] px-5 pt-7 sm:px-8 lg:px-12">
        <Link href="/" aria-label="NovaEyes" className="block w-fit text-fg">
          <Logo />
        </Link>
      </header>
      <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-5 pb-24 text-center">
        <h1 className="text-[2rem] leading-tight tracking-[-0.03em]">This link no longer works</h1>
        <p className="mt-3 text-[15px] text-muted">It expired or was turned off. Ask whoever sent it for a new one.</p>
      </main>
    </div>
  );
}
