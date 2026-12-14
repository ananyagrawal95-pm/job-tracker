-- =============================================================================
-- Job Tracker — Phase 1 database setup
--
-- HOW TO RUN: Supabase dashboard → SQL Editor → New query → paste this whole
-- file → Run. Run it once, on a fresh project.
--
-- WHAT IT CREATES:
--   1. jobs           — one row per job you're tracking
--   2. contacts       — people linked to a job (recruiter, hiring manager…)
--   3. status_events  — the timeline. Filled in AUTOMATICALLY (see trigger below)
--   4. Security rules — every user can only ever see their own rows
-- =============================================================================


-- -----------------------------------------------------------------------------
-- The five pipeline stages. An "enum" means the database rejects any other value,
-- so a typo can never create a mystery sixth column on the board.
-- -----------------------------------------------------------------------------
create type job_status as enum ('wishlist', 'applied', 'interview', 'offer', 'rejected');

-- Where a change came from. 'gmail' is unused in Phase 1 — it's here so the
-- future Gmail sync can mark the timeline entries it creates.
create type change_source as enum ('manual', 'drag', 'gmail');


-- -----------------------------------------------------------------------------
-- 1. JOBS
-- -----------------------------------------------------------------------------
create table jobs (
  id          uuid primary key default gen_random_uuid(),
  -- Who owns this job. Filled in automatically with the signed-in user.
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,

  company     text not null,
  role        text not null,
  status      job_status not null default 'wishlist',
  position    double precision not null default 0, -- order of the card inside its kanban column

  jd_text     text,   -- the pasted job description (Phase 2's AI parser will read this)
  url         text,
  salary      text,   -- free text, e.g. "$150–180k"
  location    text,
  notes       text,

  source      change_source not null default 'manual', -- 'gmail' later, if created from an email

  -- Not a real column you edit: the app passes 'drag' here when a card is dragged,
  -- so the timeline trigger knows how the status changed.
  last_change_source change_source not null default 'manual',

  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);


-- -----------------------------------------------------------------------------
-- 2. CONTACTS  (a job can have many)
-- "on delete cascade" = delete a job and its contacts disappear with it.
-- -----------------------------------------------------------------------------
create table contacts (
  id            uuid primary key default gen_random_uuid(),
  job_id        uuid not null references jobs (id) on delete cascade,
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name          text not null,
  title         text,
  email         text,
  linkedin_url  text,
  notes         text,
  created_at    timestamptz not null default now()
);


-- -----------------------------------------------------------------------------
-- 3. STATUS_EVENTS  (the timeline)
-- One row each time a job is created or moves to a new stage.
-- -----------------------------------------------------------------------------
create table status_events (
  id           uuid primary key default gen_random_uuid(),
  job_id       uuid not null references jobs (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  from_status  job_status,          -- empty when the job was first added
  to_status    job_status not null,
  source       change_source not null default 'manual',
  changed_at   timestamptz not null default now()
);

-- Indexes = a book's index: they make "find this user's jobs" fast.
create index jobs_user_idx          on jobs (user_id);
create index contacts_job_idx       on contacts (job_id);
create index status_events_job_idx  on status_events (job_id);
create index status_events_user_idx on status_events (user_id, to_status, changed_at);


-- -----------------------------------------------------------------------------
-- THE AUTO-TIMELINE
-- A "trigger" is code the database runs by itself whenever something happens.
-- Here: whenever a job is added, or its status changes, write a timeline row.
-- Because the database does it, the timeline can never be forgotten — whether
-- the change came from dragging a card, the edit form, or (later) Gmail.
-- -----------------------------------------------------------------------------
-- "security definer" lets this function write to status_events even though
-- users themselves aren't allowed to (see the read-only policy at the bottom).
create function log_status_change() returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Always keep updated_at fresh.
  new.updated_at := now();

  if tg_op = 'INSERT' then
    insert into status_events (job_id, user_id, from_status, to_status, source)
    values (new.id, new.user_id, null, new.status, new.last_change_source);

  elsif new.status is distinct from old.status then
    insert into status_events (job_id, user_id, from_status, to_status, source)
    values (new.id, new.user_id, old.status, new.status, new.last_change_source);
  end if;

  return new;
end;
$$;

-- Runs AFTER insert (the job row must exist first) …
create trigger jobs_status_after_insert
  after insert on jobs
  for each row execute function log_status_change();

-- … and BEFORE update (so it can also set updated_at on the row being saved).
create trigger jobs_status_before_update
  before update on jobs
  for each row execute function log_status_change();


-- -----------------------------------------------------------------------------
-- 4. SECURITY: ROW LEVEL SECURITY (RLS)
-- With RLS on, the database refuses every read/write unless a policy allows it.
-- Each policy says: "you may only touch rows where user_id is YOU".
-- This is what stops one user seeing another user's job search.
-- -----------------------------------------------------------------------------
alter table jobs          enable row level security;
alter table contacts      enable row level security;
alter table status_events enable row level security;

create policy "own jobs" on jobs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own contacts" on contacts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- The timeline is read-only from the app: only the trigger above writes to it.
create policy "read own timeline" on status_events
  for select using (user_id = auth.uid());
