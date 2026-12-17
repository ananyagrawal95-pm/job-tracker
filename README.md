# Job Tracker

**Live app:** https://job-tracker-one-blush-44.vercel.app

A lightweight job-application tracker: one board for every role you're chasing, from "maybe" to "offer".
Think a lighter Huntr or Teal, built as a product-management portfolio project in phases.

---

## The problem

A serious job search means juggling 20–80 applications at once. The details are scattered across
spreadsheets, browser bookmarks, email threads and memory:

- **Where does each application stand?** A spreadsheet's "status" column goes stale because updating it is a chore.
- **What did the JD actually say?** Postings get taken down. Two weeks later, at the interview, the description is gone.
- **Who did I talk to?** Recruiter names and referral contacts end up lost in an inbox.
- **Am I doing enough?** Without a weekly count, it's hard to tell if the search is on pace.

Existing tools (Huntr, Teal) solve this but are feature-heavy and push paid tiers. I wanted the core loop
(capture, move, review) to be fast and free, and to be a base for AI features that remove the manual work.

## Target user

**An individual job seeker running an active search with many applications in parallel**, for example a
product manager applying to 30+ roles over a few months. They:

- apply from many sources (LinkedIn, referrals, company sites)
- want a visual sense of their pipeline, not a spreadsheet
- care about preparing well for the interviews they do get

Out of scope for now: recruiters, teams, or anyone tracking other people's applications.

---

## Phase 1 features (this version)

| Feature | What it does |
|---|---|
| **Google sign-in** | One click; no passwords. Each user only ever sees their own data. |
| **Dashboard** | Total applications, applied this week, in progress, a by-status breakdown, and recently updated jobs. |
| **Pipeline board** | Kanban with columns Wishlist → Applied → Interview → Rejected. Drag cards between and within columns. |
| **Job detail** | Company, role, link, salary, location, the full pasted JD, notes, contacts, and a status timeline. |
| **Auto timeline** | Every stage change is recorded automatically, with when and how (dragged vs. edited). |
| **Add / edit / delete** | One shared form for adding and editing; delete asks for confirmation. |
| **CV library** | Upload PDF/Word CVs with a name for each version ("PM – fintech v3"); rename, download, delete. Files are private to you. |
| **Saved answers** | Save answers to common application questions with a live character and word count; search questions, 10 per page, copy in one click, edit, delete. |
| **Contacts** | Add recruiters, hiring managers or referrers to a job (name, title, email, LinkedIn). |
| **One consistent UI** | Shared top navigation, one colour per stage used everywhere, works on phones. |

### Key product decisions

- **The timeline is written by the database, not the app.** Whatever moves a job (drag, edit form,
  or the future Gmail sync), the history is recorded. A new feature can't forget to log it.
- **"Applied this week" counts moves into Applied**, not jobs created this week, because people often add
  roles to Wishlist days before applying.
- **Salary is free text** ("$150–180k", "£90k + equity"), because postings format it inconsistently. Numeric
  filtering can come later if it proves useful.
- **The full JD is stored**, because postings disappear and Phase 2's AI parser needs it.
- **Data is ready for Gmail sync.** Jobs and timeline entries record their source (`manual`, `drag`, `gmail`).

---

## Roadmap

### Phase 2: AI JD parser
- Paste a JD → extract **skills, seniority, responsibilities, must-haves vs. nice-to-haves**.
- Upload my resume once → a **fit score** per job, showing which requirements I match and which I'm missing.
- Sort the Wishlist by fit, so I apply to the best matches first.

### Phase 3: AI assistant over my applications
- **Chat across my whole search:** "Which interviews do I have this week?", "Which fintech roles haven't I followed up on?"
- **Interview prep per job:** likely questions from the JD, my resume stories that match each requirement, and questions to ask them.

### Phase 4: Voice
- **Voice notes** after a call, transcribed and attached to the job ("Recruiter said the team is 8 people, next round is a case study").
- **Voice commands**: "Move Stripe to Interview", "Add a note to Notion: follow up Friday".

### Gmail import (built)
Claude reads application emails through its Gmail connector and fills the board: confirmation → Applied,
interview invite → Interview, rejection → Rejected. I run it with one click ("Check Gmail for jobs" in the Claude app),
and it only reads emails since the last check.
- *Emails are messy, so nothing unclear is trusted blindly:* when the importer has to guess (role not named,
  an offer email), the card gets an amber **⚠ Check** flag with a note. "Looks right" or saving Edit clears it.
- *Why not inside the app?* Gmail read access is a Google "restricted" scope: fine for 100 test users, but a
  public launch needs Google's verification and a paid security assessment. Using Claude's connector skips that
  for my own use, and the app stays simple.
- *How it writes safely:* Settings → create an **import key**. Claude calls two database functions with it
  (`list_applications`, `import_application`); the database finds my account from the key's hash. The key can
  list/add/move jobs only, never delete. Jobs only move **forward** from email, dated to when the email arrived.

### Also planned
- **Suggestions:** nudges like "No reply from Notion in 10 days, follow up?", or "You're strongest on
  B2B platform roles; here are 3 like them."

---

## How it's built

| Building block | Plain-English role |
|---|---|
| **Next.js** | The app itself: the pages you see, plus a server side that can safely hold secret keys (needed for Gmail and AI later). |
| **Supabase** | The database (stores jobs, contacts, timeline) and Google sign-in. |
| **Row Level Security** | Database rules that make each user's rows invisible to everyone else. |
| **Tailwind CSS** | Styling, so every page uses the same spacing, colours and type. |
| **dnd-kit** | The drag-and-drop on the pipeline board. |
| **Vercel** | Hosting, so it's live on the web and redeploys every time code is pushed to GitHub. |

### Data model

```
jobs            one row per job: company, role, status, JD, link, salary, location, notes
 ├─ contacts       people linked to a job
 └─ status_events  the timeline: from → to, when, and how (manual / drag / gmail)
```

### Where things live

```
supabase/migrations/001_init.sql   database tables, the auto-timeline trigger, security rules
proxy.ts                           sends signed-out visitors to /login
app/login/                         sign-in page
app/auth/callback/                 finishes Google sign-in
app/(app)/layout.tsx               shared nav around every signed-in page
app/(app)/dashboard/               dashboard
app/(app)/pipeline/                kanban board
app/(app)/jobs/                    add, view, edit a job
components/                        reusable pieces (board, form, timeline, badges…)
lib/actions.ts                     every save/update/delete in one file
lib/statuses.ts                    the five stages, labels and colours
```

---

## Setup (about 15 minutes)

### 1. Create the Supabase project
1. At [supabase.com](https://supabase.com), create a new project.
2. Go to **SQL Editor → New query**, paste all of `supabase/migrations/001_init.sql`, and click **Run**.
3. Do the same with `supabase/migrations/002_grants.sql` (lets signed-in users reach the tables), then `003_cvs.sql` (CV storage), `004_answers.sql` (saved answers) `005_gmail_import.sql` (Gmail import) and `006_review_flag.sql` (Check flag).

### 2. Turn on Google sign-in
1. In [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services → Credentials**, create an
   **OAuth client ID** (type: Web application). You can reuse the Google Cloud project from another app.
2. Under **Authorised redirect URIs**, add: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
3. In Supabase → **Authentication → Sign In / Providers → Google**, switch it on and paste the Client ID and Secret.
4. In Supabase → **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:3000` (change to your Vercel URL once deployed)
   - **Redirect URLs**: add `http://localhost:3000/auth/callback` and, later, `https://YOUR-APP.vercel.app/auth/callback`

### 3. Run it on your computer
1. Copy `.env.local.example` to `.env.local` and fill in the two values from Supabase → **Project Settings → API**.
2. In a terminal, from this folder, run:
   ```bash
   npm install
   ```
   ```bash
   npm run dev
   ```
3. Open http://localhost:3000

### 4. Put it online
1. Push this folder to a GitHub repo.
2. In [Vercel](https://vercel.com), **Add New → Project**, pick the repo, and add the same two environment variables.
3. Add the Vercel URL to Supabase's redirect URLs (step 2.4).
