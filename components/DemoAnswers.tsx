"use client"; // the demo keeps answers in the browser only

// The demo version of the Answers page: add, edit, delete and copy all work,
// but only on screen. Nothing is saved, and a reload brings back the samples.

import { useState } from "react";
import AnswerEditor from "./AnswerEditor";
import AnswerList from "./AnswerList";
import type { Answer } from "@/lib/types";

const read = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export default function DemoAnswers({ initialAnswers }: { initialAnswers: Answer[] }) {
  const [answers, setAnswers] = useState(initialAnswers);

  async function add(form: FormData) {
    const now = new Date().toISOString();
    const answer: Answer = { id: `demo-new-${now}`, question: read(form, "question"), answer: read(form, "answer"), updated_at: now };
    setAnswers((all) => [answer, ...all]);
  }

  async function update(id: string, form: FormData) {
    const changed = { question: read(form, "question"), answer: read(form, "answer"), updated_at: new Date().toISOString() };
    // Most recently edited goes to the top, like the real page.
    setAnswers((all) => {
      const edited = all.find((a) => a.id === id);
      return edited ? [{ ...edited, ...changed }, ...all.filter((a) => a.id !== id)] : all;
    });
  }

  const remove = (id: string) => setAnswers((all) => all.filter((a) => a.id !== id));

  return (
    <>
      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-700">Add an answer</h2>
        <AnswerEditor action={add} submitLabel="Save answer" />
      </section>
      <AnswerList answers={answers} demo={{ update, remove }} />
    </>
  );
}
