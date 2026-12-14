-- =============================================================================
-- Job Tracker — CV library
--
-- HOW TO RUN: Supabase → SQL Editor → New query → paste → Run (after 002).
--
-- WHAT IT CREATES:
--   1. A private file "bucket" called cvs — a locked folder in Supabase Storage
--      where the actual PDF / Word files live.
--   2. A cvs table — one row per CV, holding the name you gave it ("PM – fintech v3")
--      and where its file is stored.
--   3. Security rules for both, so only you can see, download or delete your CVs.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. THE FILE BUCKET
-- public = false: files can't be opened by URL; the app has to ask for a
-- short-lived download link, and only the owner is allowed one.
-- Accepts PDF and Word files up to 10 MB.
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cvs',
  'cvs',
  false,
  10485760, -- 10 MB
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
);

-- Every file is saved inside a folder named after its owner's user id:
--   cvs/<your-user-id>/<random-id>-<file name>.pdf
-- These rules say: you may only read, upload or delete files in YOUR folder.
create policy "read own cv files" on storage.objects
  for select to authenticated
  using (bucket_id = 'cvs' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "upload own cv files" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'cvs' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "delete own cv files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'cvs' and (storage.foldername(name))[1] = auth.uid()::text);


-- -----------------------------------------------------------------------------
-- 2. THE CVS TABLE
-- -----------------------------------------------------------------------------
create table cvs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null,          -- the name you choose, e.g. "PM – B2B SaaS v2"
  file_path   text not null unique,   -- where the file sits in the bucket
  file_name   text not null,          -- the original file name, used when you download
  file_size   integer,                -- in bytes, shown as "240 KB"
  created_at  timestamptz not null default now()
);

create index cvs_user_idx on cvs (user_id);


-- -----------------------------------------------------------------------------
-- 3. SECURITY — same pattern as jobs: only your own rows.
-- -----------------------------------------------------------------------------
alter table cvs enable row level security;

create policy "own cvs" on cvs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update, delete on public.cvs to authenticated;
