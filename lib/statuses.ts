// The pipeline stages, in board order — the ONE place they're defined in the app.
// Change a label or colour here and it updates on the board, badges and dashboard.
// (The database also knows "offer" from 001_init.sql, but the board no longer
// uses it — offers found in email are filed under Interview with a Check flag.)

export const STATUSES = [
  { id: "wishlist", label: "Wishlist", dot: "bg-slate-400", badge: "bg-slate-100 text-slate-700" },
  { id: "applied", label: "Applied", dot: "bg-blue-500", badge: "bg-blue-50 text-blue-700" },
  // Applied jobs move here by themselves after 4 weeks with no reply (011_no_response_4_weeks.sql).
  { id: "no_response", label: "No response", dot: "bg-violet-400", badge: "bg-violet-50 text-violet-700" },
  { id: "interview", label: "Interview", dot: "bg-amber-500", badge: "bg-amber-50 text-amber-800" },
  { id: "rejected", label: "Rejected / Declined", dot: "bg-rose-500", badge: "bg-rose-50 text-rose-700" },
] as const;

// "Status" is any one of the ids above: "wishlist" | "applied" | …
export type Status = (typeof STATUSES)[number]["id"];

// Look up a stage's label/colours by its id.
// (Old timeline entries may still say "offer", so fall back to a plain grey pill.)
export function statusInfo(id: Status | string) {
  return (
    STATUSES.find((s) => s.id === id) ?? {
      id,
      label: id.charAt(0).toUpperCase() + id.slice(1),
      dot: "bg-slate-400",
      badge: "bg-slate-100 text-slate-700",
    }
  );
}

export function isStatus(value: unknown): value is Status {
  return STATUSES.some((s) => s.id === value);
}
