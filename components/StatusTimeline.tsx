// The job's history: "Added to Wishlist → Moved to Applied → …", newest first.
// The rows come from status_events, which the database writes by itself.
import { statusInfo } from "@/lib/statuses";
import type { StatusEvent } from "@/lib/types";

const HOW = { manual: "edited", drag: "dragged on board", gmail: "from email", auto: "no reply for 3 weeks" };

export default function StatusTimeline({ events }: { events: StatusEvent[] }) {
  return (
    <ol className="space-y-4">
      {events.map((e) => {
        const to = statusInfo(e.to_status);
        return (
          <li key={e.id} className="flex gap-3">
            <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${to.dot}`} />
            <div>
              <p className="text-sm text-slate-800">
                {e.from_status ? (
                  <>
                    Moved to <strong>{to.label}</strong>
                  </>
                ) : (
                  <>
                    Added to <strong>{to.label}</strong>
                  </>
                )}
              </p>
              <p className="text-xs text-slate-400">
                {new Date(e.changed_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                {(e.from_status || e.source === "gmail") && ` · ${HOW[e.source]}`}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
