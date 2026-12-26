// The columns on the Aspiration companies board, in order.
// "custom" has no fixed name: you name it on the board (saved in your profile).
export const COMPANY_COLUMNS = [
  { id: "ai_scaleup", label: "AI scaleups", dot: "bg-indigo-500" },
  { id: "big_tech", label: "Big tech", dot: "bg-emerald-500" },
  { id: "custom", label: null, dot: "bg-slate-400" },
] as const;

export type CompanyCategory = (typeof COMPANY_COLUMNS)[number]["id"];

export function isCompanyCategory(value: unknown): value is CompanyCategory {
  return COMPANY_COLUMNS.some((c) => c.id === value);
}
