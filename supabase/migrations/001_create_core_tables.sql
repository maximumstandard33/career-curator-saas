create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company text not null,
  role text not null,
  status text not null default 'Saved',
  location text,
  salary text,
  url text,
  application_date date,
  follow_up_date date,
  notes text,
  recruiter text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text,
  minutes integer not null check (minutes > 0),
  session_date date not null,
  created_at timestamptz not null default now()
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  priority text not null default 'Medium',
  due_date date,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_jobs_user_id on jobs(user_id);
create index if not exists idx_jobs_status on jobs(status);
create index if not exists idx_study_user_id on study_sessions(user_id);
create index if not exists idx_tasks_user_id on tasks(user_id);

alter table profiles enable row level security;
alter table jobs enable row level security;
alter table study_sessions enable row level security;
alter table tasks enable row level security;

create policy "profiles_are_private" on profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "jobs_are_private" on jobs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "study_sessions_are_private" on study_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tasks_are_private" on tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do update set email = excluded.email, full_name = excluded.full_name, updated_at = now();
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
