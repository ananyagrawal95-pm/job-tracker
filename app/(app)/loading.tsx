// Shown instantly whenever you open a page, while its data is still loading.
// Next.js swaps it for the real page as soon as that's ready.
import { Spinner } from "@/components/SubmitButton";

export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
        <Spinner className="text-indigo-600" />
        Loading…
      </div>
      {/* Grey placeholder blocks in the rough shape of a page */}
      <div className="animate-pulse space-y-4">
        <div className="h-7 w-48 rounded-lg bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-24 rounded-xl bg-slate-200/70" />
          <div className="h-24 rounded-xl bg-slate-200/70" />
          <div className="h-24 rounded-xl bg-slate-200/70" />
        </div>
        <div className="h-64 rounded-xl bg-slate-200/50" />
      </div>
    </div>
  );
}
