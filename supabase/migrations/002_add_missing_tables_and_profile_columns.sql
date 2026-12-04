alter table public.profiles
  add column if not exists title text,
  add column if not exists preferred_focus text;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, title, preferred_focus)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'title', ''),
    coalesce(new.raw_user_meta_data->>'preferred_focus', '')
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
    title = coalesce(nullif(excluded.title, ''), public.profiles.title),
    preferred_focus = coalesce(nullif(excluded.preferred_focus, ''), public.profiles.preferred_focus),
    updated_at = now();
  return new;
end;
$$;

create table if not exists public.resume_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role text not null default '',
  summary text not null default '',
  skills text not null default '',
  experience text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.interview_questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null default 'Behavioral',
  question text not null,
  answer text not null default '',
  difficulty text not null default 'Core' check (difficulty in ('Starter', 'Core', 'Advanced')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.coach_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_resume_drafts_user_id on public.resume_drafts(user_id);
create index if not exists idx_interview_questions_user_id on public.interview_questions(user_id);
create index if not exists idx_coach_notes_user_id on public.coach_notes(user_id);

alter table public.resume_drafts enable row level security;
alter table public.interview_questions enable row level security;
alter table public.coach_notes enable row level security;

drop policy if exists "resume_drafts_are_private" on public.resume_drafts;
create policy "resume_drafts_are_private"
  on public.resume_drafts
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "interview_questions_are_private" on public.interview_questions;
create policy "interview_questions_are_private"
  on public.interview_questions
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "coach_notes_are_private" on public.coach_notes;
create policy "coach_notes_are_private"
  on public.coach_notes
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
