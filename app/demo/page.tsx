// The public demo board: anyone can try dragging cards without signing in.
// It uses made-up sample jobs and saves nothing — reload to start again.
// Signing in shows your real board instead.
import KanbanBoard from "@/components/KanbanBoard";
import PageHeader from "@/components/PageHeader";
import { DEMO_JOBS } from "@/lib/demoJobs";

export const metadata = { title: "Demo board · Job Tracker" };

export default function DemoPage() {
  return (
    <>
      <PageHeader
        title="Pipeline (demo)"
        subtitle="Drag the sample cards between columns to try it. These companies are made up and nothing is saved — reload to start again."
      />
      <KanbanBoard initialJobs={DEMO_JOBS} demo />
    </>
  );
}
