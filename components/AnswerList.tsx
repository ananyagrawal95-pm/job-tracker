"use client"; // search, copy-to-clipboard and edit mode all happen in the browser

// Your saved answers: a search box on top, then one card per question with
// Copy / Edit / Delete buttons and the character count. 10 per page.
// On the demo page, `demo` passes in functions that change the on-screen list
// instead of the database.

import { useState } from "react";
import AnswerEditor, { countText } from "./AnswerEditor";
import { deleteAnswer, updateAnswer } from "@/lib/actions";
import type { Answer } from "@/lib/types";
import SubmitButton from "@/components/SubmitButton";

const PER_PAGE = 10;

export type DemoAnswerHandlers = {
  update: (id: string, form: FormData) => Promise<void>;
  remove: (id: string) => void;
};

export default function AnswerList({ answers, demo }: { answers: Answer[]; demo?: DemoAnswerHandlers }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // 1. Search: keep answers whose QUESTION contains the search words
  //    (answers are searched too, so "Stripe" finds a question you answered about Stripe).
  const term = search.trim().toLowerCase();
  const matches = term
    ? answers.filter((a) => a.question.toLowerCase().includes(term) || a.answer.toLowerCase().includes(term))
    : answers;

  // 2. Pages: show 10 at a time. If a delete or search leaves us past the
  //    last page, fall back to the last page that exists.
  const pageCount = Math.max(1, Math.ceil(matches.length / PER_PAGE));
  const current = Math.min(page, pageCount);
  const shown = matches.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  if (answers.length === 0) {
    return <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">No saved answers yet — add your first one above.</p>;
  }

  return (
    <div className="space-y-3">
      <input
        type="search"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1); // new search → back to page 1
        }}
        placeholder={`Search ${answers.length} saved question${answers.length === 1 ? "" : "s"}…`}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
      />

      {term && matches.length > 0 && (
        <p className="text-xs text-slate-500">
          {matches.length} match{matches.length === 1 ? "" : "es"} for “{search.trim()}”
        </p>
      )}
      {matches.length === 0 && <p className="py-6 text-center text-sm text-slate-400">No questions match “{search}”.</p>}

      {shown.map((a) => (
        <AnswerCard key={a.id} answer={a} demo={demo} />
      ))}

      {pageCount > 1 && <Pagination page={current} pageCount={pageCount} total={matches.length} onChange={setPage} />}
    </div>
  );
}

// "Showing 11–20 of 34   ← Previous  1 2 3 4  Next →"
function Pagination({
  page,
  pageCount,
  total,
  onChange,
}: {
  page: number;
  pageCount: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const go = (p: number) => {
    onChange(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const from = (page - 1) * PER_PAGE + 1;
  const to = Math.min(page * PER_PAGE, total);
  const button = "rounded-md px-3 py-1.5 text-sm disabled:opacity-40";

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 pt-2" aria-label="Pages">
      <p className="text-xs text-slate-500">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <button onClick={() => go(page - 1)} disabled={page === 1} className={`${button} text-slate-600 hover:bg-slate-100`}>
          ← Previous
        </button>
        {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => go(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${button} ${p === page ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
          >
            {p}
          </button>
        ))}
        <button onClick={() => go(page + 1)} disabled={page === pageCount} className={`${button} text-slate-600 hover:bg-slate-100`}>
          Next →
        </button>
      </div>
    </nav>
  );
}

function AnswerCard({ answer, demo }: { answer: Answer; demo?: DemoAnswerHandlers }) {
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(answer.answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500); // "Copied ✓" shows for 1.5 seconds
  }

  if (editing) {
    return (
      <div className="rounded-xl border border-indigo-200 bg-white p-5">
        <AnswerEditor
          action={demo ? (form) => demo.update(answer.id, form) : updateAnswer.bind(null, answer.id)}
          initialQuestion={answer.question}
          initialAnswer={answer.answer}
          submitLabel="Save"
          onDone={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium text-slate-900">{answer.question}</h3>
        <button
          onClick={copy}
          className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-medium ${
            copied ? "bg-emerald-50 text-emerald-700" : "bg-indigo-600 text-white hover:bg-indigo-500"
          }`}
        >
          {copied ? "Copied ✓" : "Copy answer"}
        </button>
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{answer.answer}</p>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <p className="text-xs tabular-nums text-slate-400">{countText(answer.answer)}</p>
        <div className="flex gap-1">
          <button onClick={() => setEditing(true)} className="rounded-md px-3 py-1 text-sm text-slate-500 hover:bg-slate-100">
            Edit
          </button>
          {demo ? (
            <button
              onClick={() => confirm("Delete this saved answer?") && demo.remove(answer.id)}
              className="rounded-md px-3 py-1 text-sm text-slate-400 hover:bg-rose-50 hover:text-rose-600"
            >
              Delete
            </button>
          ) : (
            <form
              action={deleteAnswer.bind(null, answer.id)}
              onSubmit={(e) => {
                if (!confirm("Delete this saved answer?")) e.preventDefault();
              }}
            >
              <SubmitButton busyLabel="Deleting…" className="rounded-md px-3 py-1 text-sm text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                Delete
              </SubmitButton>
            </form>
          )}
        </div>
      </div>
    </article>
  );
}
