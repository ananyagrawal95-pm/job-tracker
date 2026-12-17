-- =============================================================================
-- Gmail import — lets Claude (reading your Gmail) add jobs to your tracker.
--
-- HOW TO RUN: Supabase dashboard → SQL Editor → New query → paste → Run.
--
-- HOW IT WORKS
--   1. On the Settings page you create a secret "import key" (like a password
--      just for importing). Only a scrambled version (a hash) is stored here.
--   2. Claude reads your job emails and calls import_application(key, …) once
--      per email. The database checks the key, finds YOUR account from it, and
--      adds or moves the job. Nobody without the key can do anything.
--   3. gmail_last_checked / mark_gmail_checked remember when Gmail was last
--      read, so each run only looks at newer emails.
--   4. list_applications(key) lets Claude see what's already tracked, so it
--      doesn't add the same job twice.
-- =============================================================================

-- One import key per user. We store only its SHA-256 hash, never the key itself.
create table import_keys (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  key_hash   text not null unique,
  created_at timestamptz not null default now(),
  -- When Gmail was last checked. The next check only reads emails after this,
  -- so each morning run is small and quick instead of re-reading everything.
  last_checked_at timestamptz
);

alter table import_keys enable row level security;
create policy "own import key" on import_keys
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on import_keys to authenticated;


-- Turn a key into the user it belongs to (or stop with an error).
create function user_for_import_key(p_key text) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
begin
  select user_id into v_user
  from import_keys
  where key_hash = encode(sha256(convert_to(coalesce(p_key, ''), 'UTF8')), 'hex');

  if v_user is null then
    raise exception 'Invalid import key';
  end if;
  return v_user;
end;
$$;


-- What's already on the board (so the importer can match emails to jobs).
create function list_applications(p_key text)
returns table (company text, role text, status job_status, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := user_for_import_key(p_key);
begin
  return query
    select j.company, j.role, j.status, j.created_at
    from jobs j
    where j.user_id = v_user
    order by j.created_at desc;
end;
$$;


-- Add a job from an email, or move an existing one forward.
--   p_status : what the email means — applied / interview / offer / rejected
--   p_date   : when the email arrived (so the timeline and "applied this week" are right)
--   p_role   : can be left empty for emails that don't name the role
--              (e.g. "Unfortunately…") — then it matches the company's only job.
-- Returns: 'added', 'updated', 'unchanged', 'ambiguous' or 'not found'.
create function import_application(
  p_key      text,
  p_company  text,
  p_role     text,
  p_status   job_status,
  p_date     timestamptz default now(),
  p_url      text default null,
  p_location text default null,
  p_notes    text default null
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user    uuid := user_for_import_key(p_key);
  v_company text := nullif(trim(p_company), '');
  v_role    text := nullif(trim(p_role), '');
  v_job     jobs;
  v_matches int;
  -- The order of the stages. A job only ever moves forward from email,
  -- so an old "thanks for applying" can't drag an Interview back to Applied.
  v_order   job_status[] := array['wishlist', 'applied', 'interview', 'offer', 'rejected']::job_status[];
begin
  if v_company is null then
    raise exception 'Company is required';
  end if;
  p_date := coalesce(p_date, now());

  -- Find the job: same company + same role (ignoring capitals and spaces).
  if v_role is not null then
    select * into v_job from jobs
    where user_id = v_user
      and lower(trim(company)) = lower(v_company)
      and lower(trim(role)) = lower(v_role)
    limit 1;
  else
    -- No role in the email: only safe if this company has exactly one job.
    select count(*) into v_matches from jobs
    where user_id = v_user and lower(trim(company)) = lower(v_company);
    if v_matches = 0 then return 'not found'; end if;
    if v_matches > 1 then return 'ambiguous'; end if;
    select * into v_job from jobs
    where user_id = v_user and lower(trim(company)) = lower(v_company);
  end if;

  -- New job → add it, dated to the email.
  if v_job.id is null then
    if v_role is null then return 'not found'; end if;
    insert into jobs (user_id, company, role, status, url, location, notes,
                      source, last_change_source, position, created_at)
    values (v_user, v_company, v_role, p_status, p_url, p_location, p_notes,
            'gmail', 'gmail', extract(epoch from p_date) * 1000, p_date)
    returning * into v_job;

    -- The timeline trigger stamped "now"; use the email's date instead.
    update status_events set changed_at = p_date where job_id = v_job.id;
    return 'added';
  end if;

  -- Existing job → only move it forward.
  if array_position(v_order, p_status) <= array_position(v_order, v_job.status) then
    return 'unchanged';
  end if;

  update jobs set status = p_status, last_change_source = 'gmail' where id = v_job.id;

  -- Date the new timeline entry to the email too.
  update status_events set changed_at = p_date
  where id = (select id from status_events where job_id = v_job.id
              order by changed_at desc limit 1);
  return 'updated';
end;
$$;

-- When did we last check Gmail? (empty the very first time)
create function gmail_last_checked(p_key text) returns timestamptz
language sql
security definer
set search_path = public
as $$
  select last_checked_at from import_keys where user_id = user_for_import_key(p_key);
$$;

-- Remember that Gmail has been checked up to this moment.
create function mark_gmail_checked(p_key text, p_at timestamptz default now()) returns timestamptz
language sql
security definer
set search_path = public
as $$
  update import_keys set last_checked_at = p_at
  where user_id = user_for_import_key(p_key)
  returning last_checked_at;
$$;

-- Only these functions are callable from outside, and only with a valid key.
revoke execute on function user_for_import_key(text) from public, anon, authenticated;
grant execute on function list_applications(text) to anon, authenticated;
grant execute on function gmail_last_checked(text) to anon, authenticated;
grant execute on function mark_gmail_checked(text, timestamptz) to anon, authenticated;
grant execute on function import_application(text, text, text, job_status, timestamptz, text, text, text)
  to anon, authenticated;
