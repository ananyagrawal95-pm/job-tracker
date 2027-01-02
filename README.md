# Job Tracker

A lightweight job application tracker: one board for every role I'm applying to, filled in from my Gmail.

**Live:** https://job-tracker-one-blush-44.vercel.app (sign in with Google; you get your own empty board)

## Problem

My applications were scattered across a spreadsheet, bookmarks and my inbox. The status column went stale, and job descriptions disappeared before the interview.

## Who it's for

Me, running a PM job search with many applications at once. Anyone can sign in and use it; each person only sees their own data.

## What it does

![Pipeline board](docs/images/pipeline.png)

*The pipeline board, shown with sample jobs (the companies are made up).*

- **Pipeline board:** Wishlist → Applied → No response → Interview → Rejected / Declined. Drag cards between columns. Applications with no reply for 4 weeks move to No response by themselves. Archive old cards without losing them.
- **Aspiration companies:** a second board for places I'd like to work, before there's a job to apply to.
- **Automatic timeline:** every status change is recorded with when and how (dragged, edited, or from email).
- **Gmail import:** a Claude skill reads application emails and adds or moves jobs. Emails it isn't sure about get an amber **⚠ Check** flag.
- **Dashboard:** total applications, applied this week, in progress, and recent updates.
- **Job page:** the full pasted job description, notes, salary, location and contacts.
- **CV library and saved answers:** upload CV versions; save answers to common application questions with a word count.
- **Case studies:** a public page with write-ups of my other projects ([/case-studies](https://job-tracker-one-blush-44.vercel.app/case-studies)).

## Product decisions

1. **The database writes the timeline, not the app.** Whatever moves a job (drag, edit form or email import), the change is logged. A new feature can't forget to record history.
2. **Gmail import runs through Claude, not inside the app.** Reading Gmail is a Google "restricted" permission: a public app needs Google's verification and a paid security review. Using Claude's Gmail connector with a limited import key avoids that for my own use. The key can list, add and move jobs, never delete, and jobs only move forward from email.
3. **Flag guesses instead of trusting them.** Emails are messy. When the importer has to guess (the role isn't named, or it looks like an offer), it still adds the job but marks it ⚠ Check, so I confirm it on the board.
4. **"Applied this week" counts moves into Applied,** not jobs created this week, because I often add roles to Wishlist days before applying.

Architecture, data model and roadmap: [docs/how-it-works.md](docs/how-it-works.md).

## Built with

- Next.js (React, TypeScript) and Tailwind CSS
- Supabase: Postgres, Google sign-in, file storage, Row Level Security
- dnd-kit for drag and drop
- Hosted on Vercel
- Gmail import: a Claude skill using Claude's Gmail connector

I built this with Claude (Claude Code). I made the product calls and tested it; Claude wrote the code.

## Run it yourself

See [docs/setup.md](docs/setup.md) (about 15 minutes: a Supabase project, Google sign-in, then `npm install` and `npm run dev`).
