"use client"; // shows the new key once and copies it

import { useState } from "react";
import { createImportKey } from "@/lib/actions";
import { Spinner } from "@/components/SubmitButton";

// Create (or replace) the secret key Claude uses to add jobs from your Gmail.
export default function ImportKeyCard({ hasKey, createdAt }: { hasKey: boolean; createdAt?: string }) {
  const [key, setKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function makeKey() {
    if (hasKey && !confirm("Make a new key? The old one will stop working.")) return;
    setBusy(true);
    try {
      setKey(await createImportKey());
      setCopied(false);
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!key) return;
    await navigator.clipboard.writeText(key);
    setCopied(true);
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        {hasKey
          ? `You have a key (made ${new Date(createdAt!).toLocaleDateString()}).`
          : "You don't have a key yet."}
      </p>

      {key && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
          <p className="mb-2 text-xs text-amber-800">
            Copy it now — it won&apos;t be shown again. Treat it like a password.
          </p>
          <div className="flex gap-2">
            <code className="min-w-0 flex-1 truncate rounded bg-white px-2 py-1.5 text-xs">{key}</code>
            <button onClick={copy} className="rounded-md bg-slate-900 px-3 text-xs font-medium text-white">
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
        </div>
      )}

      <button
        onClick={makeKey}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
      >
        {busy && <Spinner />}
        {busy ? "Creating…" : hasKey ? "Make a new key" : "Create import key"}
      </button>
    </div>
  );
}
