// Edit (or delete) a job. "[id]" in the folder name means the job's id comes from the URL.
import { notFound } from "next/navigation";
import DeleteJobButton from "@/components/DeleteJobButton";
import JobForm from "@/components/JobForm";
import PageHeader from "@/components/PageHeader";
import { updateJob } from "@/lib/actions";
import { requireUser } from "@/lib/supabase/server";
import type { Job } from "@/lib/types";

export default async function EditJobPage({ params }: PageProps<"/jobs/[id]/edit">) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const { data: job } = await supabase.from("jobs").select("*").eq("id", id).maybeSingle<Job>();
  if (!job) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={`Edit · ${job.company}`}>
        <DeleteJobButton jobId={job.id} />
      </PageHeader>
      <JobForm action={updateJob.bind(null, job.id)} job={job} cancelHref={`/jobs/${job.id}`} />
    </div>
  );
}
