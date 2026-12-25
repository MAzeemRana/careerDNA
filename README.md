# careerDNA / RAFA Associates — Job Board

A job-board web app built with Next.js 16 (App Router), React 19, and hand-written CSS.
Browse and filter roles, save a shortlist, and apply — either on a local SQLite database
or on Supabase (Postgres + Auth).

The eight listings that ship with the app are **sample data** with invented companies and
salaries, labelled "Sample listing" in the UI. Replace them before launch.

## Features

- Responsive job search with keyword, location, category, and work-style filters
- Job detail pages with requirements, salary, and an application form
- Saved jobs, stored locally when signed out and synced to the account when signed in
- Email/password accounts with hashed passwords (scrypt locally, Supabase Auth upstream)
- Career-path and jobseeker landing pages, about and contact forms
- Keyboard focus rings, reduced-motion support, and WCAG AA contrast

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16, React 19, plain JavaScript |
| Styling | Hand-written CSS (`app/globals.css`, `app/auth.css`) |
| Local database | SQLite via `node:sqlite` (Node 22.13+) |
| Backend-as-a-service | Supabase (Postgres, Auth, Row Level Security) |
| Icons | `lucide-react` |

## Getting started

Requires Node.js 22.13 or later (for `node:sqlite`).

```bash
npm install
npm run db:init
npm run dev
```

Open http://localhost:3000.

On Windows, if PowerShell blocks npm scripts, use `npm.cmd` in place of `npm`.

## Backend: SQLite by default, Supabase when configured

The app picks its data driver at startup from the environment:

- **No Supabase variables** → local SQLite driver. Everything works out of the box.
- **Both Supabase variables set** → Supabase Postgres and Supabase Auth.

Every module under `lib/data/` and `lib/session.js` implements both paths, so pages and
API routes never branch on the driver themselves.

### Switching to Supabase

1. Create a project at supabase.com.
2. Copy the project URL and the **anon** key into `.env.local`:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

3. Apply the schema in `supabase/migrations/0001_init.sql` — paste it into the Supabase
   SQL editor, or use the CLI:

   ```bash
   supabase link --project-ref your-project-ref
   supabase db push
   ```

4. Load the sample jobs:

   ```bash
   SUPABASE_SERVICE_ROLE_KEY=… npm run db:seed:supabase
   ```

5. In the Supabase dashboard under **Authentication → URL Configuration**, add
   `http://localhost:3000/auth/callback` to the redirect URLs so email confirmation
   and password-reset links land correctly.

6. Restart the dev server.

The migration creates `jobs`, `saved_jobs`, `applications`, and `contact_messages`, with
Row Level Security enabled on every table. Jobs are readable by anyone; saved jobs only
by their owner; applications and contact messages accept anonymous inserts.

Job search runs through the `search_jobs()` Postgres function rather than a client-built
`or()` filter. PostgREST splits that filter on commas, so a query containing one — or a
crafted value — would otherwise inject extra conditions.

`proxy.js` (Next 16 renamed `middleware.js` to `proxy.js`) refreshes the Supabase session
cookie on each request.

## Project structure

```text
app/                  Pages and API routes
  api/auth/           signup, login, logout, me
  api/jobs/           list and detail
  api/saved/          saved jobs for the signed-in user
  api/applications/   job applications
  api/contact/        contact form
components/           UI components, auth provider, saved-jobs hook
lib/
  data/               jobs, saved jobs, messages — one module, two drivers
  supabase/           browser and server Supabase clients
  session.js          currentUser / signIn / signUp / signOut
  auth.js             local password hashing and session tokens
  db.js, migrate.js   SQLite connection and schema migrations
  rate-limit.js       per-instance throttling for auth and form posts
database/             SQLite schema, sample jobs, the database file itself
scripts/seed.js       npm run db:init
supabase/             Migration and local Supabase config
proxy.js              Session refresh (Next 16 middleware)
```

## Notes

- `npm run db:init` is idempotent and migrates older databases in place.
- The rate limiter is per-instance and in-memory. On serverless, each instance keeps its
  own counters — treat it as a speed bump, not a guarantee. In production, rely on
  Supabase's built-in auth rate limits.
- Accounts created on the local driver live in `database/RAFA Associates.sqlite`.
  Accounts created on Supabase live in `auth.users`.

---

**careerDNA** — Connecting people with career opportunities.
