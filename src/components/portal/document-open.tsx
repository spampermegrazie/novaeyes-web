"use client";

import { useState, useTransition } from "react";
import { openDocument } from "@/app/app/client/actions";
import { BTN } from "@/components/dashboard/styles";

/** Opens a shared document through a short-lived signed link. */
export function OpenDocument({ id }: { id: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="flex items-center gap-3">
      {error && <span className="text-[13px] text-red-300">{error}</span>}
      <button
        type="button"
        disabled={pending}
        className={BTN}
        onClick={() => {
          // Open the tab now, while the click still counts as the user's: browsers block a later window.open.
          const tab = window.open("", "_blank");
          start(async () => {
            const r = await openDocument(id);
            if (r.url && tab) tab.location.href = r.url;
            else {
              tab?.close();
              setError(r.error ?? "Couldn't open it. Try again.");
            }
          });
        }}
      >
        {pending ? "Opening" : "Open"}
      </button>
    </span>
  );
}
