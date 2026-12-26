// Job detail: everything about one job — details, JD, notes, contacts, and its timeline.
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactList from "@/components/ContactList";
import StatusBadge from "@/components/StatusBadge";
import StatusTimeline from "@/components/StatusTimeline";
import SubmitButton from "@/components/SubmitButton";
import { markJobReviewed, restoreJob } from "@/lib/actions";
import { requireUser } from "@/lib/supabase/server";
import type { Contact, Job, StatusEvent } from "@/lib/types";

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-3 text-sm font-semibold text-slate-700">{title}</h2>
      {children}
    </section>
  );
}

export default async function JobPage({ params }: PageProps<"/jobs/[id]">) {
  const { id } = await params;
  const { supabase } = await requireUser();

  // Load the job, its contacts and its timeline in parallel.
  const [{ data: job }, { data: contacts }, { data: events }] = await Promise.all([
    supabase.from("jobs").select("*").eq("id", id).maybeSingle<Job>(),
    supabase.from("contacts").select("*").eq("job_id", id).order("created_at"),
    supabase.from("status_events").select("*").eq("job_id", id).order("changed_at", { ascending: false }),
  ]);
  if (!job) notFound();

  const details = [
    { label: "Location", value: job.location },
    { label: "Salary", value: job.salary },
    { label: "Added", value: new Date(job.created_at).toLocaleDateString(undefined, { dateStyle: "medium" }) },
  ];

  return (
    <>
      <Link href="/pipeline" className="text-sm text-slate-500 hover:text-slate-900">
        ← Pipeline
      </Link>

      <div className="mt-3 mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-900">{job.role}</h1>
            <StatusBadge status={job.status} />
          </div>
          <p className="mt-1 text-slate-500">
            {job.company}
            {job.url && (
              <>
                {" · "}
                <a href={job.url} target="_blank" className="text-indigo-600 hover:underline">
                  View posting ↗
                </a>
              </>
            )}
          </p>
        </div>
        <Link
          href={`/jobs/${job.id}/edit`}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Edit
        </Link>
      </div>

      {job.archived_at && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-100 p-4">
          <p className="flex-1 text-sm text-slate-700">This job is archived, so it isn&apos;t on your board.</p>
          <form action={restoreJob.bind(null, job.id)}>
            <SubmitButton busyLabel="Restoring…" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Restore
            </SubmitButton>
          </form>
        </div>
      )}

      {/* Added from email but something was unclear — ask you to check it */}
      {job.needs_review && (
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="flex-1 text-sm text-amber-900">
            <strong>⚠ Please check this job.</strong> {job.review_note ?? "It was added from an email that wasn't fully clear."}{" "}
            Fix anything wrong with <em>Edit</em>, or confirm it.
          </p>
          <form action={markJobReviewed.bind(null, job.id)}>
            <SubmitButton
              busyLabel="Saving…"
              className="rounded-lg bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-500"
            >
              Looks right
            </SubmitButton>
          </form>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: the main content */}
        <div className="space-y-6 lg:col-span-2">
          <Panel title="Details">
            <dl className="grid grid-cols-3 gap-4 text-sm">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="text-slate-400">{d.label}</dt>
                  <dd className="text-slate-800">{d.value || "—"}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel title="Job description">
            {job.jd_text ? (
              <p className="max-h-[32rem] overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {job.jd_text}
              </p>
            ) : (
              <p className="text-sm text-slate-400">No JD pasted yet. Add it via Edit.</p>
            )}
          </Panel>

          <Panel title="Notes">
            {job.notes ? (
              <p className="whitespace-pre-wrap text-sm text-slate-700">{job.notes}</p>
            ) : (
              <p className="text-sm text-slate-400">No notes yet.</p>
            )}
          </Panel>
        </div>

        {/* Right: timeline and contacts */}
        <div className="space-y-6">
          <Panel title="Timeline">
            <StatusTimeline events={(events ?? []) as StatusEvent[]} />
          </Panel>
          <Panel title="Contacts">
            <ContactList jobId={job.id} contacts={(contacts ?? []) as Contact[]} />
          </Panel>
        </div>
      </div>
    </>
  );
}
