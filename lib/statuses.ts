// The five pipeline stages, in board order — the ONE place they're defined in the app.
// Change a label or colour here and it updates on the board, badges and dashboard.
// (The database has the same five values in 001_init.sql.)

export const STATUSES = [
  { id: "wishlist", label: "Wishlist", dot: "bg-slate-400", badge: "bg-slate-100 text-slate-700" },
  { id: "applied", label: "Applied", dot: "bg-blue-500", badge: "bg-blue-50 text-blue-700" },
  { id: "interview", label: "Interview", dot: "bg-amber-500", badge: "bg-amber-50 text-amber-800" },
  { id: "offer", label: "Offer", dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700" },
  { id: "rejected", label: "Rejected", dot: "bg-rose-500", badge: "bg-rose-50 text-rose-700" },
] as const;

// "Status" is any one of the ids above: "wishlist" | "applied" | …
export type Status = (typeof STATUSES)[number]["id"];

// Look up a stage's label/colours by its id.
export function statusInfo(id: Status) {
  return STATUSES.find((s) => s.id === id)!;
}

export function isStatus(value: unknown): value is Status {
  return STATUSES.some((s) => s.id === value);
}
