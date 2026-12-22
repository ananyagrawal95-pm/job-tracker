// Settings page: the import key that lets Claude fill your tracker from Gmail.
import ImportKeyCard from "@/components/ImportKeyCard";
import PageHeader from "@/components/PageHeader";
import SubmitButton from "@/components/SubmitButton";
import { savePortfolioUrl } from "@/lib/actions";
import { requireUser } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("import_keys").select("created_at, last_checked_at").maybeSingle();
  const { data: profile } = await supabase.from("profiles").select("portfolio_url").maybeSingle();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" />

      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-700">Portfolio link</h2>
        <p className="mb-4 mt-1 text-sm text-slate-500">
          Add your portfolio or personal website and a &ldquo;Portfolio ↗&rdquo; link appears in your top menu.
          Only you see it. Leave it empty and save to remove it.
        </p>
        <form action={savePortfolioUrl} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            inputMode="url"
            name="portfolio_url"
            defaultValue={profile?.portfolio_url ?? ""}
            placeholder="https://your-portfolio.com"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <SubmitButton busyLabel="Saving…" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">
            Save
          </SubmitButton>
        </form>
      </section>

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
