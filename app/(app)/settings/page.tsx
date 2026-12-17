// Settings page: the import key that lets Claude fill your tracker from Gmail.
import ImportKeyCard from "@/components/ImportKeyCard";
import PageHeader from "@/components/PageHeader";
import { requireUser } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("import_keys").select("created_at, last_checked_at").maybeSingle();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" />

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-700">Gmail import</h2>
        <p className="mb-4 mt-1 text-sm text-slate-500">
          Claude reads your job emails (applications, interview invites, rejections) and adds or moves jobs here.
          It uses this key to write to your tracker — it never sees your Google password, and the key can only list, add
          or update jobs — not delete anything or see your notes, CVs or answers. Jobs it adds are marked &ldquo;from email&rdquo; in their timeline.
        </p>
        <p className="mb-4 text-sm text-slate-600">
          Last Gmail check:{" "}
          <strong>
            {data?.last_checked_at
              ? new Date(data.last_checked_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
              : "never"}
          </strong>
        </p>
        <ImportKeyCard hasKey={!!data} createdAt={data?.created_at} />
      </section>
    </div>
  );
}
