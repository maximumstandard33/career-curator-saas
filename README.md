# Career Curator

A personal job search, study log, and resume tracker built with Next.js, TypeScript, Tailwind CSS, and Supabase.

**Live app:** https://career-curator-saas.vercel.app/

I built this to replace messy spreadsheets and scattered notes while applying for frontend developer roles and internships. Every account gets private access to its own job pipeline, study sessions, tasks, resume draft, and interview prep backed by Supabase Row-Level Security.

---

## Screenshots

| Overview | Job Pipeline |
| --- | --- |
| ![Dashboard](./docs/screenshots/dashboard.png) | ![Jobs](./docs/screenshots/jobs.png) |

| Study Log |
| --- |
| ![Study](./docs/screenshots/study.png) |

---

## What it does

- **Auth & route protection** — Email signup/login via Supabase Auth, SSR cookie handling with `@supabase/ssr`, and Next.js 16 `proxy.ts` redirecting unauthenticated requests away from app routes.
- **Dashboard & tasks** — Tracks application counts, interview/offer rates, weekly study progress, upcoming follow-ups, and daily tasks (`create`, `toggle`, `delete`).
- **Job pipeline** — Manages applications across 6 stages (`Saved`, `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`) with search, status filtering, editing, and CSV export.
- **Study log** — Records prep sessions across Frontend, DSA, Interview, and Career Docs with subject-wise totals.
- **Resume editor & PDF export** — Live preview, completeness score, client-side frontend keyword checker (`React`, `TypeScript`, `Next.js`, etc.), and clean `@media print` styling for saving as PDF.
- **Interview prep** — Editable STAR/technical Q&A bank, personal notes, and rule-based feedback driven by your own saved pipeline and resume data (no external AI API keys required).

---

## Tech stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript
- Tailwind CSS v4, Lucide icons
- Supabase (Auth, PostgreSQL, Row-Level Security)
- Vitest, React Testing Library, ESLint

---

## Running locally

1. Clone and install dependencies:

   ```bash
   git clone https://github.com/maximumstandard33/career-curator-saas.git
   cd career-curator-saas
   npm install
   ```

2. Create `.env.local` in the project root:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

3. Run the SQL files in `supabase/migrations/` (`001` through `004`) inside your Supabase SQL Editor to set up the tables, auth trigger, grants, and RLS policies.

4. Start the dev server:

   ```bash
   npm run dev
   ```

Open http://localhost:3000.

---

## Checks

```bash
npm run lint
npm run test
npm run build
```
