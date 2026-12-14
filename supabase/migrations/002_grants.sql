-- =============================================================================
-- Job Tracker — let signed-in users reach the tables
--
-- HOW TO RUN: Supabase → SQL Editor → New query → paste → Run (after 001_init.sql).
--
-- WHY: newer Supabase projects don't automatically let the app talk to new tables.
-- These lines open the door for SIGNED-IN users only ("authenticated").
-- Signed-out visitors ("anon") get nothing.
-- The Row Level Security rules in 001_init.sql still apply on top of this, so each
-- user can still only see and change their OWN rows.
-- =============================================================================

grant select, insert, update, delete on public.jobs     to authenticated;
grant select, insert, update, delete on public.contacts to authenticated;
grant select                         on public.status_events to authenticated; -- read-only: only the trigger writes here
