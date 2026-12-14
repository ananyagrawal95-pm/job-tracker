"use client"; // runs in the browser: it sends the file straight to Supabase Storage

// =============================================================================
// Upload a CV in two steps:
//   1. put the file in your private folder in the "cvs" storage bucket
//   2. add a row to the cvs table with the name you chose
// If step 2 fails, the file from step 1 is removed, so nothing is left half-saved.
// =============================================================================

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Spinner } from "./SubmitButton";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB — the bucket's limit too
const ACCEPT = ".pdf,.doc,.docx";

export default function CvUploadForm({ userId }: { userId: string }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function chooseFile(chosen: File | null) {
    setError(null);
    setFile(chosen);
    // Suggest a name from the file name ("CV_fintech.pdf" → "CV_fintech") if none typed yet.
    if (chosen && !name) setName(chosen.name.replace(/\.[^.]+$/, ""));
  }

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !name.trim()) return;
    if (file.size > MAX_BYTES) return setError("That file is over 10 MB.");

    setBusy(true);
    setError(null);
    const supabase = createClient();

    // Your folder / a random id (so two "CV.pdf" files never clash) - the original name
    const safeFileName = file.name.replace(/[^\w.\-]+/g, "_");
    const path = `${userId}/${crypto.randomUUID()}-${safeFileName}`;

    // Step 1: the file
    const { error: uploadError } = await supabase.storage.from("cvs").upload(path, file, { contentType: file.type });
    if (uploadError) {
      setBusy(false);
      return setError(`Upload failed: ${uploadError.message}`);
    }

    // Step 2: the row
    const { error: rowError } = await supabase.from("cvs").insert({
      name: name.trim(),
      file_path: path,
      file_name: file.name,
      file_size: file.size,
    });
    if (rowError) {
      await supabase.storage.from("cvs").remove([path]); // tidy up step 1
      setBusy(false);
      return setError(`Couldn't save: ${rowError.message}`);
    }

    // Done: clear the form and reload the list.
    setName("");
    setFile(null);
    if (fileInput.current) fileInput.current.value = "";
    setBusy(false);
    router.refresh();
  }

  const input =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100";

  return (
    <form onSubmit={upload} className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-4 text-sm font-semibold text-slate-700">Upload a CV</h2>
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="block text-sm font-medium text-slate-700">
          File (PDF or Word, max 10 MB)
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPT}
            required
            onChange={(e) => chooseFile(e.target.files?.[0] ?? null)}
            className="mt-1 block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="e.g. PM – B2B SaaS v2"
            className={input}
          />
        </label>
        <button
          disabled={busy || !file}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {busy && <Spinner />}
          {busy ? "Uploading…" : "Upload"}
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-rose-600">{error}</p>}
    </form>
  );
}
