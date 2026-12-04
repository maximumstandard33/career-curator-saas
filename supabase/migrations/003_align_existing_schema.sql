-- Align legacy table columns with Career Curator SaaS MVP schema.
-- Safe to run multiple times (idempotent).

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, user_id, email, full_name, title, preferred_focus)
  values (
    new.id,
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'title', ''),
    coalesce(new.raw_user_meta_data->>'preferred_focus', '')
  )
  on conflict (id) do update
  set
    user_id = coalesce(public.profiles.user_id, excluded.user_id),
    email = excluded.email,
    full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
    title = coalesce(nullif(excluded.title, ''), public.profiles.title),
    preferred_focus = coalesce(nullif(excluded.preferred_focus, ''), public.profiles.preferred_focus),
    updated_at = now();
  return new;
end;
$$;

alter table public.jobs
  add column if not exists url text,
  add column if not exists recruiter text;

alter table public.study_sessions
  add column if not exists title text,
  add column if not exists subject text,
  add column if not exists session_date date;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'study_sessions' and column_name = 'topic'
  ) then
    alter table public.study_sessions alter column topic set default '';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'study_sessions' and column_name = 'completed'
  ) then
    alter table public.study_sessions alter column completed set default true;
  end if;
end $$;

alter table public.tasks
  add column if not exists updated_at timestamptz not null default now();

alter table public.resume_drafts
  add column if not exists role text not null default '',
  add column if not exists summary text not null default '',
  add column if not exists skills text not null default '',
  add column if not exists experience text not null default '',
  add column if not exists updated_at timestamptz not null default now();

alter table public.interview_questions
  add column if not exists category text not null default 'Behavioral',
  add column if not exists question text not null default '',
  add column if not exists answer text not null default '',
  add column if not exists difficulty text not null default 'Core',
  add column if not exists updated_at timestamptz not null default now();

alter table public.coach_notes
  add column if not exists notes text not null default '',
  add column if not exists updated_at timestamptz not null default now();
