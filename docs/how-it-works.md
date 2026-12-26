# Job Tracker: how it works and what's next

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
 └─ status_events  the timeline: from → to, when, and how (manual / drag / gmail / auto)

target_companies  the Aspiration companies board: name, column, offices, careers link, notes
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
app/(app)/companies/               Aspiration companies board
components/                        reusable pieces (board, form, timeline, badges…)
lib/actions.ts                     every save/update/delete in one file
lib/statuses.ts                    the stages, labels and colours
```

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
interview invite → Interview, rejection → Rejected. I run it on demand with a Claude skill (`/check-gmail-for-jobs`),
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
