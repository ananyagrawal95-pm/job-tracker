"use client"; // the character count updates as you type, which needs the browser

// The question + answer form, used both to add a new answer and to edit one.
// Below the answer box it shows a live count: "412 characters · 71 words".

import { useRef, useState } from "react";
import { Spinner } from "./SubmitButton";

// Characters include spaces and line breaks — the way application forms count them.
export function countText(text: string) {
  const characters = text.length;
  const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
  return `${characters.toLocaleString()} characters · ${words.toLocaleString()} words`;
}

export default function AnswerEditor({
  action,
  initialQuestion = "",
  initialAnswer = "",
  submitLabel,
  onDone,
}: {
  action: (form: FormData) => Promise<void>; // the server function that saves it
  initialQuestion?: string;
  initialAnswer?: string;
  submitLabel: string;
  onDone?: () => void; // e.g. close the edit box after saving
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [answer, setAnswer] = useState(initialAnswer);
  const [saving, setSaving] = useState(false);

  async function save(form: FormData) {
    setSaving(true);
    await action(form);
    setSaving(false);
    // For "add", empty the form so it's ready for the next one.
    if (!initialQuestion) {
      formRef.current?.reset();
      setAnswer("");
    }
    onDone?.();
  }

  const input =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100";

  return (
    <form ref={formRef} action={save} className="space-y-4">
      <label className="block text-sm font-medium text-slate-700">
        Question
        <input
          name="question"
          required
          defaultValue={initialQuestion}
          placeholder="e.g. Why do you want to work here?"
          className={input}
        />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Answer
        <textarea
          name="answer"
          required
          rows={6}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          className={input}
        />
      </label>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs tabular-nums text-slate-500">{countText(answer)}</p>
        <div className="flex gap-2">
          {onDone && initialQuestion && (
            <button type="button" onClick={onDone} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
          )}
          <button
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:cursor-wait disabled:opacity-60"
          >
            {saving && <Spinner />}
            {saving ? "Saving…" : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
