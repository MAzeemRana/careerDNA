-- careerDNA / RAFA Associates — Supabase schema
-- Run with: supabase db push   (or paste into the SQL editor)

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- jobs
create table if not exists public.jobs (
  id              text primary key,
  title           text not null,
  company         text not null,
  company_initials text not null,
  category        text not null,
  location        text not null,
  workplace       text not null check (workplace in ('Remote', 'Hybrid', 'On-site')),
  employment_type text not null,
  salary_min      integer,
  salary_max      integer,
  currency        text not null default 'USD',
  description     text not null,
  requirements    jsonb not null default '[]'::jsonb,
  tags            jsonb not null default '[]'::jsonb,
  posted_at       date not null,
  featured        boolean not null default false,
  is_demo         boolean not null default false,
  created_at      timestamptz not null default now()
);

create index if not exists idx_jobs_posted_at on public.jobs (posted_at desc);
create index if not exists idx_jobs_category on public.jobs (category);
create index if not exists idx_jobs_location on public.jobs (location);

alter table public.jobs enable row level security;

drop policy if exists "jobs are readable by everyone" on public.jobs;
create policy "jobs are readable by everyone"
  on public.jobs for select
  using (true);

-- ------------------------------------------------------------ profiles
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles are readable by owner" on public.profiles;
create policy "profiles are readable by owner"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles are updatable by owner" on public.profiles;
create policy "profiles are updatable by owner"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Keep a profile row in sync with every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------- saved_jobs
create table if not exists public.saved_jobs (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  job_id     text not null references public.jobs (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, job_id)
);

alter table public.saved_jobs enable row level security;

drop policy if exists "saved jobs are readable by owner" on public.saved_jobs;
create policy "saved jobs are readable by owner"
  on public.saved_jobs for select
  using (auth.uid() = user_id);

drop policy if exists "saved jobs are insertable by owner" on public.saved_jobs;
create policy "saved jobs are insertable by owner"
  on public.saved_jobs for insert
  with check (auth.uid() = user_id);

drop policy if exists "saved jobs are deletable by owner" on public.saved_jobs;
create policy "saved jobs are deletable by owner"
  on public.saved_jobs for delete
  using (auth.uid() = user_id);

-- -------------------------------------------------------- applications
create table if not exists public.applications (
  id          uuid primary key default gen_random_uuid(),
  job_id      text not null references public.jobs (id) on delete cascade,
  user_id     uuid references auth.users (id) on delete set null,
  full_name   text not null,
  email       text not null,
  cover_note  text,
  created_at  timestamptz not null default now()
);

create index if not exists idx_applications_job on public.applications (job_id);

alter table public.applications enable row level security;

-- Anyone may apply, signed in or not.
drop policy if exists "applications are insertable by anyone" on public.applications;
create policy "applications are insertable by anyone"
  on public.applications for insert
  with check (true);

-- Applicants can see their own submissions once signed in.
drop policy if exists "applications are readable by applicant" on public.applications;
create policy "applications are readable by applicant"
  on public.applications for select
  using (auth.uid() = user_id);

-- ---------------------------------------------------- contact_messages
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null,
  email      text not null,
  phone      text,
  subject    text,
  message    text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "contact messages are insertable by anyone" on public.contact_messages;
create policy "contact messages are insertable by anyone"
  on public.contact_messages for insert
  with check (true);
