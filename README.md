# Career Curator SaaS

A full-stack career operating system built with Next.js App Router, React, TypeScript, Tailwind CSS, and Supabase (Auth + PostgreSQL + Row-Level Security). The original static project in the repository root remains untouched.

## Features

- **Protected User Accounts**: Email/password signup, sign-in, sign-out, and Next.js 16 `proxy.ts` route protection with Supabase SSR.
- **Dashboard & Tasks**: Application funnel metrics, study progress, upcoming follow-ups, task creation/completion, and personalized coaching summaries.
- **Job Pipeline Tracker**: Full status stages (`Saved`, `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`), edit/delete, search & filter, and CSV export.
- **Study Tracker**: Log focused prep sessions across Frontend, DSA, Interview, Career Docs, and Product with subject totals.
- **Resume Center**: Live resume editor, built-in frontend keyword readiness check, and clean print-to-PDF support.
- **Career Coach**: Editable STAR & technical interview Q&A bank, personal notes, and built-in pipeline insights without paid external AI keys.

## Local Development

```bash
cd saas-app
npm install
cp .env.example .env.local
```

Add your Supabase URL and anon key to `.env.local`, then apply the SQL migrations in `supabase/migrations/` in order (`001`, `002`, `003`, `004`) via the Supabase SQL Editor.

```bash
npm run dev
```

Open `http://localhost:3000`.

## Deploying to Vercel

1. Push the repository to GitHub (`.env.local` is gitignored via `saas-app/.gitignore`).
2. Import the repository in **Vercel** and set **Root Directory** to `saas-app`.
3. Add environment variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL` (your deployed `https://...vercel.app` URL)
4. In **Supabase → Authentication → URL Configuration**, set **Site URL** to your Vercel URL and add `https://your-app.vercel.app/**` to **Redirect URLs**.
5. Deploy.

## Scripts

```bash
npm run dev
npm run lint
npm run test
npm run build
```
