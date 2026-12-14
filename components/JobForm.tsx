// The add/edit form. Used by both /jobs/new (empty) and /jobs/[id]/edit (pre-filled).
// `action` is the server function that saves it (createJob or updateJob).
import Link from "next/link";
import { STATUSES } from "@/lib/statuses";
import type { Job } from "@/lib/types";
import SubmitButton from "@/components/SubmitButton";

const input =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100";
const label = "block text-sm font-medium text-slate-700";

export default function JobForm({
  action,
  job,
  cancelHref,
}: {
  action: (form: FormData) => Promise<void>;
  job?: Job;
  cancelHref: string;
}) {
  return (
    <form action={action} className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={label}>
          Company *
          <input name="company" required defaultValue={job?.company} className={input} placeholder="Stripe" />
        </label>
        <label className={label}>
          Role *
          <input name="role" required defaultValue={job?.role} className={input} placeholder="Senior Product Manager" />
        </label>
        <label className={label}>
          Status
          <select name="status" defaultValue={job?.status ?? "wishlist"} className={input}>
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          Job link
          <input name="url" type="url" defaultValue={job?.url ?? ""} className={input} placeholder="https://…" />
        </label>
        <label className={label}>
          Salary
          <input name="salary" defaultValue={job?.salary ?? ""} className={input} placeholder="$150–180k" />
        </label>
        <label className={label}>
          Location
          <input name="location" defaultValue={job?.location ?? ""} className={input} placeholder="London · Hybrid" />
        </label>
      </div>

      <label className={label}>
        Job description
        <textarea name="jd_text" rows={8} defaultValue={job?.jd_text ?? ""} className={input} placeholder="Paste the full JD here" />
      </label>

      <label className={label}>
        Notes
        <textarea name="notes" rows={4} defaultValue={job?.notes ?? ""} className={input} placeholder="Referral, prep thoughts, follow-ups…" />
      </label>

      <div className="flex justify-end gap-2">
        <Link href={cancelHref} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
          Cancel
        </Link>
        <SubmitButton busyLabel="Saving…" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">
          {job ? "Save changes" : "Add job"}
        </SubmitButton>
      </div>
    </form>
  );
}
