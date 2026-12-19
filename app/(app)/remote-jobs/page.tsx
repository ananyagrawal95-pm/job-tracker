// Remote jobs page: London startups (Series A+) hiring in Bangalore or remote-India.
// One card per company with links to check; cross them off as you go.
import LeadList from "@/components/LeadList";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/supabase/server";
import type { Lead } from "@/lib/types";

export default async function RemoteJobsPage() {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: true });
  const leads = (data ?? []) as Lead[];

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Remote jobs"
        subtitle="London startups (Series A and later) hiring Product Managers in Bangalore or remote-India. Check each one, then shortlist it, mark it not a fit, or delete it."
      />
      <LeadList leads={leads} />
    </div>
  );
}
