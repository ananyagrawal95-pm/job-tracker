-- =============================================================================
-- Archiving jobs, and the Aspiration companies board.
--
-- HOW TO RUN: Supabase → SQL Editor → New query → paste → Run (after 009, or
-- after 008 if you don't use the Ask page).
-- =============================================================================

-- 1. ARCHIVE: archived jobs leave the board but keep everything (notes, timeline).
alter table jobs add column archived_at timestamptz; -- empty = not archived

-- If a company emails about an archived job (say, an interview invite), the
-- Gmail import moves it on. Bring it back to the board so you don't miss it.
create function unarchive_on_email() returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status is distinct from old.status and new.last_change_source = 'gmail' then
    new.archived_at := null;
  end if;
  return new;
end;
$$;

create trigger jobs_unarchive_on_email
  before update on jobs
  for each row execute function unarchive_on_email();


-- 2. ASPIRATION COMPANIES: places you'd like to work, before there's a job.
create table target_companies (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null,
  -- Which column it's in. 'custom' is the one you name yourself.
  category    text not null default 'ai_scaleup' check (category in ('ai_scaleup', 'big_tech', 'custom')),
  position    double precision not null default 0,
  url         text,   -- careers page
  offices     text,   -- e.g. "Bengaluru · London"
  notes       text,
  created_at  timestamptz not null default now()
);
create index target_companies_user_idx on target_companies (user_id);

alter table target_companies enable row level security;
create policy "own target companies" on target_companies
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.target_companies to authenticated;

-- Your name for the third column.
alter table profiles add column company_column_name text;
