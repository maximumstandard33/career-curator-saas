# Supabase setup

This folder contains the SQL migration for the Career Curator app.

## 1. Create a Supabase project

- Go to https://supabase.com
- Create a new project
- Copy the Project URL and anon key
- Keep the service role key private

## 2. Add environment variables

Create `.env.local` in the app root with:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

## 3. Run the migration

Use the Supabase SQL editor or `supabase db push`.

```bash
npx supabase login
npx supabase init
npx supabase db push
```

## 4. Enable auth

In the Supabase dashboard:
- Authentication > Providers > Email
- Turn on Email sign-in
- Set email confirmation if desired

## 5. Test login

- Open the app
- Go to `/signup`
- Create a user
- Go to `/login`
- Confirm the dashboard loads with user-specific data

## 6. Important

This is a real database setup, but it only works after credentials are entered.
The app does not pretend it is connected if the env vars are missing.
