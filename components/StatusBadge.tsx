// A small coloured pill showing a job's stage, e.g. "Interview".
import { statusInfo, type Status } from "@/lib/statuses";

export default function StatusBadge({ status }: { status: Status }) {
  const s = statusInfo(status);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
