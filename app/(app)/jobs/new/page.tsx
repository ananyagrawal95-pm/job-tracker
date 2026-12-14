// Add a job.
import JobForm from "@/components/JobForm";
import PageHeader from "@/components/PageHeader";
import { createJob } from "@/lib/actions";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Add job" />
      <JobForm action={createJob} cancelHref="/pipeline" />
    </div>
  );
}
