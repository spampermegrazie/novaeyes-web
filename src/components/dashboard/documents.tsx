"use client";

import { useRef, useState } from "react";
import { deleteDocument, documentLink, documentUploadUrl, registerDocument } from "@/app/app/admin/client/[id]/actions";
import { ActionButton, BTN, BTN_DANGER, BTN_PRIMARY, Notice } from "./forms";

const MAX = 50 * 1024 * 1024;

/** Upload: the file goes straight from the browser to storage on a one-time signed link, then gets listed. */
export function DocumentUpload({ clientId, anonKey }: { clientId: string; anonKey: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<{ ok?: boolean; error?: string; message?: string } | null>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setResult(null);
    for (const file of Array.from(files)) {
      if (file.size > MAX) {
        setResult({ error: `${file.name} is over 50MB.` });
        continue;
      }
      setBusy(file.name);
      const slot = await documentUploadUrl(clientId, file.name, file.size);
      if (!slot.ok) {
        setResult({ error: slot.error });
        continue;
      }
      const body = new FormData();
      body.append("cacheControl", "3600");
      body.append("", file);
      const put = await fetch(slot.url, { method: "PUT", body, headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}`, "x-upsert": "false" } });
      if (!put.ok) {
        setResult({ error: `Upload of ${file.name} failed (${put.status}).` });
        continue;
      }
      setResult(await registerDocument(clientId, { path: slot.path, name: file.name, size: file.size, type: file.type || "application/octet-stream" }));
    }
    setBusy(null);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="flex flex-col items-end gap-3">
      <input ref={input} type="file" multiple className="sr-only" onChange={(e) => upload(e.target.files)} id="doc-upload" />
      <label htmlFor="doc-upload" className={`${BTN_PRIMARY} cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
        {busy ? `Uploading ${busy.length > 24 ? busy.slice(0, 24) + "…" : busy}` : "Upload documents"}
      </label>
      <Notice state={result} />
    </div>
  );
}

export function DocumentActions({ id }: { id: string }) {
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="flex flex-wrap items-center justify-start gap-2 sm:justify-end">
      <button
        type="button"
        className={BTN}
        onClick={async () => {
          setError(null);
          const r = await documentLink(id);
          if (r.url) window.open(r.url, "_blank", "noopener");
          else setError(r.error ?? "Could not open it.");
        }}
      >
        Open
      </button>
      <ActionButton action={deleteDocument.bind(null, id)} confirm="Delete for the client too?" className={BTN_DANGER} showResult={false}>
        Delete
      </ActionButton>
      {error && <span className="text-xs text-red-300">{error}</span>}
    </span>
  );
}
