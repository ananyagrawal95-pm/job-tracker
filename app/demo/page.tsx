// The public demo board: anyone can try dragging cards without signing in.
// It uses made-up sample jobs and saves nothing — reload to start again.
// Signing in shows your real board instead.
import Link from "next/link";
import KanbanBoard from "@/components/KanbanBoard";
import PageHeader from "@/components/PageHeader";
import { DEMO_JOBS } from "@/lib/demoJobs";

export const metadata = { title: "Demo board · Job Tracker" };

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
          <span className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-sm text-white">J</span>
            Job Tracker
          </span>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Demo</span>
          <Link href="/login" className="ml-auto text-sm font-medium text-indigo-600 hover:text-indigo-500">
            Sign in to use your own board →
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <PageHeader
          title="Pipeline (demo)"
          subtitle="Drag the sample cards between columns to try it. These companies are made up and nothing is saved — reload to start again."
        />
        <KanbanBoard initialJobs={DEMO_JOBS} demo />
      </main>
    </div>
  );
}
