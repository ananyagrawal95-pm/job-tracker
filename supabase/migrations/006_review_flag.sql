-- =============================================================================
-- "Check this" flag for jobs the Gmail import wasn't sure about.
--
-- HOW TO RUN: Supabase dashboard → SQL Editor → New query → paste → Run.
--
--   • jobs.needs_review / review_note — an amber "Check" flag on the card, with
--     a note saying what to check (e.g. "Role guessed — email didn't say").
--     Clear it with "Looks right" on the job page, or by saving the Edit form.
--   • import_application gets one more (optional) input, p_review_note.
--   • Offers are filed under Interview (the board has no Offer column now).
-- =============================================================================

alter table jobs add column needs_review boolean not null default false;
alter table jobs add column review_note  text;

-- Replace the import function with the new version (one extra input).
drop function import_application(text, text, text, job_status, timestamptz, text, text, text);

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
  p_notes    text default null,
  -- Set when the email was unclear (e.g. role guessed). The card gets a
  -- "Check" flag and this note explains what to check.
  p_review_note text default null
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

  -- The board has no Offer column any more: file offers under Interview,
  -- flagged so you notice them.
  if p_status = 'offer' then
    p_status := 'interview';
    p_review_note := coalesce(p_review_note || ' ', '') || 'This email looks like an offer.';
  end if;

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
                      source, last_change_source, position, created_at,
                      needs_review, review_note)
    values (v_user, v_company, v_role, p_status, p_url, p_location, p_notes,
            'gmail', 'gmail', extract(epoch from p_date) * 1000, p_date,
            p_review_note is not null, p_review_note)
    returning * into v_job;

    -- The timeline trigger stamped "now"; use the email's date instead.
    update status_events set changed_at = p_date where job_id = v_job.id;
    return 'added';
  end if;

  -- Existing job → only move it forward.
  if array_position(v_order, p_status) <= array_position(v_order, v_job.status) then
    -- Status stays, but still raise the flag if this email was unclear.
    if p_review_note is not null then
      update jobs set needs_review = true, review_note = p_review_note where id = v_job.id;
    end if;
    return 'unchanged';
  end if;

  update jobs set status = p_status, last_change_source = 'gmail',
                  needs_review = (p_review_note is not null) or needs_review,
                  review_note = coalesce(p_review_note, review_note)
  where id = v_job.id;

  -- Date the new timeline entry to the email too.
  update status_events set changed_at = p_date
  where id = (select id from status_events where job_id = v_job.id
              order by changed_at desc limit 1);
  return 'updated';
end;
$$;

grant execute on function import_application(text, text, text, job_status, timestamptz, text, text, text, text)
  to anon, authenticated;

-- Flag the one job imported so far with a guessed role.
update jobs set needs_review = true, review_note = 'Role guessed — the email didn''t say which role.'
where source = 'gmail' and company = 'Neo';
