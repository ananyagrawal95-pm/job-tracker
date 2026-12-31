// Pipeline page: loads your jobs, then hands them to the drag-and-drop board.
import Link from "next/link";
import KanbanBoard from "@/components/KanbanBoard";
import PageHeader from "@/components/PageHeader";
import { moveNoResponse } from "@/lib/noResponse";
import { requireUser } from "@/lib/supabase/server";
import type { Job } from "@/lib/types";

export default async function PipelinePage() {
  const { supabase } = await requireUser();
  await moveNoResponse(supabase);
  const { data } = await supabase.from("jobs").select("*").order("position");
  const jobs = ((data ?? []) as Job[]).filter((j) => !j.archived_at);
  const toCheck = jobs.filter((j) => j.needs_review).length;

  return (
    <>
      <PageHeader
        title="Pipeline"
        subtitle={
          <>
            Drag cards between columns as things move. Click a card to open it.
            Applied jobs with no reply for 4 weeks move to No response.
            {toCheck > 0 && (
              <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                ⚠ {toCheck} to check
              </span>
            )}
          </>
        }
      />
      {jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-slate-600">No jobs yet.</p>
          <Link href="/jobs/new" className="mt-2 inline-block text-sm font-medium text-indigo-600 hover:underline">
            Add your first job →
          </Link>
        </div>
      ) : (
        <KanbanBoard initialJobs={jobs} />
      )}
    </>
  );
}
