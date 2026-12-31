-- =============================================================================
-- "No response" after 4 weeks (was 3), and the Gmail check can apply it too.
--
-- HOW TO RUN: Supabase → SQL Editor → New query → paste → Run (after 010).
-- Safe to run twice.
-- =============================================================================

-- The one place the waiting time is set. Both functions below use it.
create or replace function no_response_after() returns interval
language sql immutable
as $$ select interval '28 days' $$;

-- The day a job was applied for: the day it last entered Applied. For jobs added
-- from an email that is the email's date; for jobs added by hand, the day added.
-- Dragging a card back to Applied restarts the clock.
create or replace function applied_on(p_job jobs) returns timestamptz
language sql stable
set search_path = public
as $$
  select coalesce(
    (select max(e.changed_at) from status_events e
     where e.job_id = p_job.id and e.to_status = 'applied'),
    p_job.created_at)
$$;

-- Called by the app when you open the dashboard or board. Runs as you, so Row
-- Level Security still applies.
create or replace function move_no_response() returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  update jobs j
  set status = 'no_response', last_change_source = 'auto'
  where j.user_id = auth.uid()
    and j.status = 'applied'
    and applied_on(j) < now() - no_response_after();
end;
$$;

-- Called by the Gmail check, with the import key. Same rule, and it returns the
-- jobs it moved so the summary can list them.
create or replace function import_move_no_response(p_key text)
returns table (company text, role text, applied_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := user_for_import_key(p_key);
begin
  return query
    update jobs j
    set status = 'no_response', last_change_source = 'auto'
    where j.user_id = v_user
      and j.status = 'applied'
      and applied_on(j) < now() - no_response_after()
    returning j.company, j.role, applied_on(j);
end;
$$;

revoke execute on function no_response_after(), applied_on(jobs), move_no_response() from public, anon;
grant execute on function no_response_after(), applied_on(jobs), move_no_response() to authenticated;
grant execute on function import_move_no_response(text) to anon, authenticated;
