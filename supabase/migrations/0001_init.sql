-- careerDNA / RAFA Associates — Supabase schema
-- Apply with: supabase db push   (or paste into the SQL editor)

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- jobs
create table if not exists public.jobs (
  id               text primary key,
  title            text not null,
  company          text not null,
  company_initials text not null,
  category         text not null,
  location         text not null,
  workplace        text not null check (workplace in ('Remote', 'Hybrid', 'On-site')),
  employment_type  text not null,
  salary_min       integer,
  salary_max       integer,
  currency         text not null default 'USD',
  description      text not null,
  requirements     jsonb not null default '[]'::jsonb,
  tags             jsonb not null default '[]'::jsonb,
  posted_at        date not null,
  featured         boolean not null default false,
  is_demo          boolean not null default false,
  created_at       timestamptz not null default now()
);

create index if not exists idx_jobs_posted_at on public.jobs (posted_at desc);
create index if not exists idx_jobs_category on public.jobs (category);
create index if not exists idx_jobs_location on public.jobs (location);

alter table public.jobs enable row level security;

drop policy if exists "jobs are readable by everyone" on public.jobs;
create policy "jobs are readable by everyone"
  on public.jobs for select
  using (true);

-- Search runs in Postgres so filter values never reach PostgREST's query
-- grammar. Building `or()` strings client-side breaks on commas and lets a
-- crafted value inject extra conditions.
create or replace function public.search_jobs(
  p_query     text default '',
  p_location  text default '',
  p_category  text default '',
  p_workplace text default '',
  p_limit     integer default 100
)
returns setof public.jobs
language sql
stable
as $$
  select *
  from public.jobs
  where (p_query = ''
         or title ilike '%' || p_query || '%'
         or company ilike '%' || p_query || '%'
         or exists (
              select 1 from jsonb_array_elements_text(tags) as tag
              where tag ilike '%' || p_query || '%'
            ))
    and (p_location = ''
         or location ilike '%' || p_location || '%'
         or workplace ilike '%' || p_location || '%')
    and (p_category = '' or category = p_category)
    and (p_workplace = '' or workplace = p_workplace)
  order by featured desc, posted_at desc
  limit least(greatest(p_limit, 1), 200);
$$;

grant execute on function public.search_jobs(text, text, text, text, integer) to anon, authenticated;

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
  id         uuid primary key default gen_random_uuid(),
  job_id     text not null references public.jobs (id) on delete cascade,
  user_id    uuid references auth.users (id) on delete set null,
  full_name  text not null,
  email      text not null,
  cover_note text,
  created_at timestamptz not null default now()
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
