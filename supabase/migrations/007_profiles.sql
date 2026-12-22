-- =============================================================================
-- Job Tracker — your profile (for now: just your portfolio link)
--
-- HOW TO RUN: Supabase → SQL Editor → New query → paste → Run (after 006).
--
-- Each person can save their own portfolio website in Settings. It shows as
-- "Portfolio ↗" in their own top menu, and nobody else sees it.
-- =============================================================================

create table profiles (
  user_id        uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  portfolio_url  text,
  updated_at     timestamptz not null default now()
);

-- Same security pattern as every other table: only your own row.
alter table profiles enable row level security;

create policy "own profile" on profiles
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update, delete on public.profiles to authenticated;
