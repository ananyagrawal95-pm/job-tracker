// CVs page: a small library of your CV versions — upload, rename, download, delete.
import PageHeader from "@/components/PageHeader";
import CvUploadForm from "@/components/CvUploadForm";
import { DeleteCvButton, DownloadCvButton } from "@/components/CvActions";
import { renameCv } from "@/lib/actions";
import { requireUser } from "@/lib/supabase/server";
import type { Cv } from "@/lib/types";

// 245760 → "240 KB"
function formatSize(bytes: number | null) {
  if (!bytes) return "";
  return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default async function CvsPage() {
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("cvs").select("*").order("created_at", { ascending: false });
  const cvs = (data ?? []) as Cv[];

  return (
    <>
      <PageHeader title="CVs" subtitle="Keep every version of your CV in one place. Name them so you know which is which." />

      <CvUploadForm userId={user.id} />

      <section className="mt-6 rounded-xl border border-slate-200 bg-white">
        {cvs.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-400">No CVs yet — upload your first one above.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {cvs.map((cv) => (
              <li key={cv.id} className="flex flex-wrap items-center gap-3 p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-semibold text-indigo-600">
                  {cv.file_name.split(".").pop()?.toUpperCase()}
                </span>

                <div className="min-w-0 flex-1">
                  {/* The name is an editable box: change it and press Enter to save. */}
                  <form action={renameCv.bind(null, cv.id)}>
                    <input
                      name="name"
                      defaultValue={cv.name}
                      aria-label="CV name"
                      title="Click to rename, then press Enter"
                      className="w-full rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium text-slate-900 hover:border-slate-200 focus:border-indigo-500 focus:outline-none"
                    />
                  </form>
                  <p className="truncate px-1.5 text-xs text-slate-400">
                    {cv.file_name} · {formatSize(cv.file_size)} · added{" "}
                    {new Date(cv.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                  </p>
                </div>

                <div className="flex gap-1">
                  <DownloadCvButton cv={cv} />
                  <DeleteCvButton cv={cv} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
