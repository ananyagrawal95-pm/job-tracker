# Job Tracker: setup

Takes about 15 minutes.

### 1. Create the Supabase project
1. At [supabase.com](https://supabase.com), create a new project.
2. Go to **SQL Editor → New query**, paste all of `supabase/migrations/001_init.sql`, and click **Run**.
3. Do the same with `supabase/migrations/002_grants.sql` (lets signed-in users reach the tables), then `003_cvs.sql` (CV storage), `004_answers.sql` (saved answers) `005_gmail_import.sql` (Gmail import), `006_review_flag.sql` (Check flag), `007_profiles.sql` (portfolio link), `008_no_response.sql` (No response stage), `010_archive_and_companies.sql` (archiving and the companies board) and `011_no_response_4_weeks.sql` (No response after 4 weeks).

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
