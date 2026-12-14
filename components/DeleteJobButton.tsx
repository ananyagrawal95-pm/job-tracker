"use client"; // needs the browser's "Are you sure?" popup

import { deleteJob } from "@/lib/actions";
import SubmitButton from "@/components/SubmitButton";

export default function DeleteJobButton({ jobId }: { jobId: string }) {
  return (
    <form
      action={deleteJob.bind(null, jobId)}
      onSubmit={(e) => {
        if (!confirm("Delete this job, its contacts and its timeline? This can't be undone.")) e.preventDefault();
      }}
    >
      <SubmitButton busyLabel="Deleting…" className="rounded-lg px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50">
        Delete job
      </SubmitButton>
    </form>
  );
}
