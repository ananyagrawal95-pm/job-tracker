// Aspiration companies: places you'd like to work, sorted into columns.
import CompanyBoard from "@/components/CompanyBoard";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/supabase/server";
import type { TargetCompany } from "@/lib/types";

export const metadata = { title: "Aspiration companies · Job Tracker" };

export default async function CompaniesPage() {
  const { supabase } = await requireUser();
  const [{ data: companies, error }, { data: profile }] = await Promise.all([
    supabase.from("target_companies").select("*").order("position"),
    supabase.from("profiles").select("company_column_name").maybeSingle(),
  ]);

  return (
    <>
      <PageHeader title="Aspiration companies" subtitle="Places you'd like to work. Drag cards between columns." />
      {error ? (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          Couldn&apos;t load your companies. If this page is new, run the latest database setup file in Supabase first.
        </p>
      ) : (
        <CompanyBoard initialCompanies={(companies ?? []) as TargetCompany[]} customName={profile?.company_column_name ?? ""} />
      )}
    </>
  );
}
