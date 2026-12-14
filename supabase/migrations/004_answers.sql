-- =============================================================================
-- Job Tracker — saved application answers
--
-- HOW TO RUN: Supabase → SQL Editor → New query → paste → Run (after 003).
--
-- One row per question you've answered before ("Why do you want to work here?"),
-- so you can copy your answer into the next application form.
-- =============================================================================

create table answers (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question    text not null,
  answer      text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index answers_user_idx on answers (user_id);

-- Same security pattern as every other table: only your own rows.
alter table answers enable row level security;

create policy "own answers" on answers
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update, delete on public.answers to authenticated;
