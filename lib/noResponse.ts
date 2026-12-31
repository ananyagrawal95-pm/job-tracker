// The 4-week rule: applied jobs with no reply move to "No response".
// The database does the work (011_no_response_4_weeks.sql). Pages call this just before
// loading jobs, so what you see is always up to date.
import type { createClient } from "@/lib/supabase/server";

export async function moveNoResponse(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { error } = await supabase.rpc("move_no_response");
  // Don't break the page over this: the jobs just stay in Applied until next time.
  if (error) console.error("move_no_response failed:", error.message);
}
