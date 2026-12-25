// Dashboard: the headline numbers for your job search.
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { requireUser } from "@/lib/supabase/server";
import { moveNoResponse } from "@/lib/noResponse";
import { STATUSES } from "@/lib/statuses";
import type { Job } from "@/lib/types";

// Monday 00:00 of the current week (local server time).
function startOfWeek() {
  const d = new Date();
  const daysSinceMonday = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - daysSinceMonday);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default async function DashboardPage() {
  const { supabase } = await requireUser();
  await moveNoResponse(supabase);

  // Ask the database for two things at once: all your jobs, and this week's "→ Applied" timeline entries.
  const [{ data: jobRows }, { data: appliedRows }] = await Promise.all([
    supabase.from("jobs").select("*").order("updated_at", { ascending: false }),
    supabase
      .from("status_events")
      .select("job_id")
      .eq("to_status", "applied")
      .gte("changed_at", startOfWeek().toISOString()),
  ]);

  const jobs = (jobRows ?? []) as Job[];
  // A job moved to Applied twice this week still counts once.
  const appliedThisWeek = new Set((appliedRows ?? []).map((r) => r.job_id)).size;
  const countFor = (status: string) => jobs.filter((j) => j.status === status).length;
  const active = countFor("applied") + countFor("interview");

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Your job search at a glance." />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total applications" value={jobs.length} hint="Every job you're tracking" />
        <StatCard label="Applied this week" value={appliedThisWeek} hint="Moved to Applied since Monday" />
        <StatCard label="In progress" value={active} hint="Applied + Interview" />
      </div>

      {/* By status: a row per stage with a bar showing its share */}
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-slate-700">By status</h2>
        <ul className="space-y-3">
          {STATUSES.map((s) => {
            const n = countFor(s.id);
            const pct = jobs.length ? (n / jobs.length) * 100 : 0;
            return (
              <li key={s.id} className="flex items-center gap-3 text-sm">
                <span className="w-24 text-slate-600">{s.label}</span>
                <div className="h-2 flex-1 rounded-full bg-slate-100">
                  <div className={`h-2 rounded-full ${s.dot}`} style={{ width: `${pct}%` }} />
                </div>
                <span className="w-8 text-right font-medium tabular-nums text-slate-900">{n}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">Recently updated</h2>
          <Link href="/pipeline" className="text-sm text-indigo-600 hover:underline">
            Open pipeline →
          </Link>
        </div>
        {jobs.length === 0 ? (
          <p className="text-sm text-slate-400">
            Nothing yet —{" "}
            <Link href="/jobs/new" className="text-indigo-600 hover:underline">
              add your first job
            </Link>
            .
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {jobs.slice(0, 5).map((j) => (
              <li key={j.id}>
                <Link href={`/jobs/${j.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:bg-slate-50">
                  <span className="text-sm">
                    <span className="font-medium text-slate-900">{j.role}</span>
                    <span className="text-slate-500"> · {j.company}</span>
                  </span>
                  <StatusBadge status={j.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
