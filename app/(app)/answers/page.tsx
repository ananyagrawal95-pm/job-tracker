// Answers page: save your answers to common application questions, then copy them into forms.
import AnswerEditor from "@/components/AnswerEditor";
import AnswerList from "@/components/AnswerList";
import PageHeader from "@/components/PageHeader";
import { createAnswer } from "@/lib/actions";
import { requireUser } from "@/lib/supabase/server";
import type { Answer } from "@/lib/types";

export default async function AnswersPage() {
  const { supabase } = await requireUser();
  // Most recently edited first.
  const { data } = await supabase.from("answers").select("*").order("updated_at", { ascending: false });
  const answers = (data ?? []) as Answer[];

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Answers" subtitle="Save answers to common application questions, then copy them in one click." />

      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-700">Add an answer</h2>
        <AnswerEditor action={createAnswer} submitLabel="Save answer" />
      </section>

      <AnswerList answers={answers} />
    </div>
  );
}
