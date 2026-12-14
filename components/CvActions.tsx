"use client"; // download and delete need the browser (a download link, an "are you sure?" popup)

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { deleteCv } from "@/lib/actions";
import type { Cv } from "@/lib/types";
import SubmitButton, { Spinner } from "@/components/SubmitButton";

// Download: the bucket is private, so we ask Supabase for a link that works
// for 60 seconds only, and open it straight away. It saves with the original file name.
export function DownloadCvButton({ cv }: { cv: Cv }) {
  const [busy, setBusy] = useState(false);

  async function download() {
    setBusy(true);
    const { data, error } = await createClient()
      .storage.from("cvs")
      .createSignedUrl(cv.file_path, 60, { download: cv.file_name });
    setBusy(false);
    if (error || !data) return alert("Couldn't get the file — please try again.");
    window.location.href = data.signedUrl;
  }

  return (
    <button
      onClick={download}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60"
    >
      {busy && <Spinner />}
      {busy ? "Preparing…" : "Download"}
    </button>
  );
}

export function DeleteCvButton({ cv }: { cv: Cv }) {
  return (
    <form
      action={deleteCv.bind(null, cv.id)}
      onSubmit={(e) => {
        if (!confirm(`Delete "${cv.name}"? The file will be removed for good.`)) e.preventDefault();
      }}
    >
      <SubmitButton busyLabel="Deleting…" className="rounded-md px-3 py-1.5 text-sm text-slate-400 hover:bg-rose-50 hover:text-rose-600">
        Delete
      </SubmitButton>
    </form>
  );
}
