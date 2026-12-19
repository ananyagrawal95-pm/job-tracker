-- =============================================================================
-- Remote jobs — a list of companies to look into (London startups hiring in
-- Bangalore or remote-India), separate from the Pipeline board.
--
-- HOW TO RUN: Supabase dashboard → SQL Editor → New query → paste → Run (after 006).
--
--   • One row per company. You cross them off on the Remote jobs page:
--     To check → Shortlisted / Not a fit, or delete the row.
--   • Claude adds rows with import_lead(key, …) using the same import key as
--     the Gmail import (Settings page). Re-adding a company updates its row
--     instead of making a duplicate, and never changes the status you set.
-- =============================================================================

create table leads (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  company       text not null,
  website       text,
  careers_url   text,
  hq            text,          -- e.g. "London"
  stage         text,          -- e.g. "Series B — $40M, Mar 2026"
  india_signal  text,          -- why we think they hire in India
  india_location text,         -- "Bengaluru", "Remote (India)" …
  open_roles    text,          -- one per line: "Senior PM | https://…"
  salary        text,          -- "Not listed" if the posting doesn't say
  notes         text,
  status        text not null default 'to_check'
                check (status in ('to_check', 'shortlisted', 'not_a_fit')),
  source        text not null default 'manual',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index leads_user_idx on leads (user_id);
create unique index leads_user_company_idx on leads (user_id, lower(trim(company)));

alter table leads enable row level security;
create policy "own leads" on leads
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.leads to authenticated;


-- Add a company, or refresh the research on one already listed.
-- Returns 'added' or 'updated'. The status you set on the page is kept.
create function import_lead(
  p_key            text,
  p_company        text,
  p_website        text default null,
  p_careers_url    text default null,
  p_hq             text default null,
  p_stage          text default null,
  p_india_signal   text default null,
  p_india_location text default null,
  p_open_roles     text default null,
  p_salary         text default null,
  p_notes          text default null
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user    uuid := user_for_import_key(p_key);
  v_company text := nullif(trim(p_company), '');
  v_id      uuid;
begin
  if v_company is null then
    raise exception 'Company is required';
  end if;

  select id into v_id from leads
  where user_id = v_user and lower(trim(company)) = lower(v_company);

  if v_id is null then
    insert into leads (user_id, company, website, careers_url, hq, stage, india_signal,
                       india_location, open_roles, salary, notes, source)
    values (v_user, v_company, p_website, p_careers_url, p_hq, p_stage, p_india_signal,
            p_india_location, p_open_roles, p_salary, p_notes, 'claude');
    return 'added';
  end if;

  update leads set
    website        = coalesce(p_website, website),
    careers_url    = coalesce(p_careers_url, careers_url),
    hq             = coalesce(p_hq, hq),
    stage          = coalesce(p_stage, stage),
    india_signal   = coalesce(p_india_signal, india_signal),
    india_location = coalesce(p_india_location, india_location),
    open_roles     = coalesce(p_open_roles, open_roles),
    salary         = coalesce(p_salary, salary),
    updated_at     = now()
  where id = v_id;
  return 'updated';
end;
$$;

-- What's already listed (so Claude doesn't re-research the same companies).
create function list_leads(p_key text)
returns table (company text, status text, created_at timestamptz)
language sql
security definer
set search_path = public
as $$
  select company, status, created_at from leads
  where user_id = user_for_import_key(p_key)
  order by created_at;
$$;

grant execute on function import_lead(text, text, text, text, text, text, text, text, text, text, text)
  to anon, authenticated;
grant execute on function list_leads(text) to anon, authenticated;
