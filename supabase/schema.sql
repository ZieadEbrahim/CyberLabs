-- CyberLabs schema — run once in the Supabase SQL editor (Project -> SQL Editor -> New query).
-- Safe to re-run: every statement is idempotent (create-if-not-exists / create-or-replace / drop-if-exists-then-create).

-- ============================================================
-- profiles
-- ============================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  -- Nullable: existing accounts created before usernames existed have none,
  -- and can keep signing in by email forever — only new signups are required
  -- to pick one. Lowercase-only so lookups/uniqueness are case-insensitive
  -- without a separate citext dependency.
  username text unique,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

-- Added after the initial release, once username login was introduced.
alter table public.profiles add column if not exists username text unique;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_username_format') then
    alter table public.profiles add constraint profiles_username_format
      check (username is null or username ~ '^[a-z][a-z0-9_]{2,19}$');
  end if;
end $$;

alter table public.profiles enable row level security;

-- Auto-create a profile row whenever a new auth user signs up. Username
-- comes from options.data.username on the client's signUp() call — invalid
-- or already-taken usernames fail this insert (and so fail the signup
-- transaction atomically), which is the authoritative check; the client
-- also pre-validates via is_username_available() below purely for a nicer
-- error message before hitting this hard failure.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, username)
  values (new.id, new.email, new.raw_user_meta_data->>'username');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Both callable by anon (pre-signup / pre-login, before any session exists).
-- SECURITY DEFINER bypasses profiles' owner-only RLS so an anonymous caller
-- can resolve "does this username exist" / "what email does it map to"
-- without being able to read anyone's profile row directly.
create or replace function public.is_username_available(check_username text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select not exists (select 1 from public.profiles where username = lower(check_username));
$$;

create or replace function public.get_email_for_username(check_username text)
returns text
language sql
security definer
stable
set search_path = public
as $$
  select email from public.profiles where username = lower(check_username) limit 1;
$$;

grant execute on function public.is_username_available(text) to anon, authenticated;
grant execute on function public.get_email_for_username(text) to anon, authenticated;

-- Non-recursive admin check. SECURITY DEFINER makes this function run as its
-- owner (the postgres role, which owns these tables), so its internal query
-- bypasses RLS instead of re-triggering it — checking this from another
-- table's policy does NOT recurse. `set search_path` blocks search-path
-- hijacking. Do NOT set FORCE ROW LEVEL SECURITY on any table here — that
-- would remove the owner-bypass this function relies on.
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());

drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin" on public.profiles
  for select using (public.is_admin());

-- Students may update their own display_name only — role changes must go
-- through the admin-gated set_user_role() RPC below, never a direct PATCH.
-- Without this column-level revoke, a plain `using (id = auth.uid())` update
-- policy would let a student self-promote by sending {"role":"admin"} to
-- their own row via the PostgREST API directly (e.g. from devtools).
revoke update on public.profiles from authenticated;
grant update (display_name) on public.profiles to authenticated;

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid());

create or replace function public.set_user_role(target_user uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized';
  end if;
  if new_role not in ('student', 'admin') then
    raise exception 'invalid role';
  end if;
  update public.profiles set role = new_role where id = target_user;
end;
$$;

-- ============================================================
-- quiz_progress / fib_progress — mirror the client-side Zustand store shape,
-- one row per (user, quiz-or-fib id) rather than one JSON blob per user, so
-- upserts stay scoped to exactly what changed and admin aggregate queries
-- are plain selects instead of JSONB path digging.
-- ============================================================

create table if not exists public.quiz_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  quiz_id text not null,
  picks jsonb not null default '{}'::jsonb,     -- Record<qIndex, oIndex>
  correct jsonb not null default '{}'::jsonb,   -- Record<qIndex, boolean>
  updated_at timestamptz not null default now(),
  primary key (user_id, quiz_id)
);

-- Added after the initial release, once quiz-correctness gating was introduced.
alter table public.quiz_progress add column if not exists correct jsonb not null default '{}'::jsonb;

create table if not exists public.fib_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  fib_id text not null,
  values jsonb not null default '{}'::jsonb,   -- Record<qIndex, string>
  correct jsonb not null default '{}'::jsonb,  -- Record<qIndex, boolean|null>
  updated_at timestamptz not null default now(),
  primary key (user_id, fib_id)
);

alter table public.quiz_progress enable row level security;
alter table public.fib_progress enable row level security;

drop policy if exists "quiz_progress_own_rw" on public.quiz_progress;
create policy "quiz_progress_own_rw" on public.quiz_progress
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "quiz_progress_admin_ro" on public.quiz_progress;
create policy "quiz_progress_admin_ro" on public.quiz_progress
  for select using (public.is_admin());

drop policy if exists "quiz_progress_admin_delete" on public.quiz_progress;
create policy "quiz_progress_admin_delete" on public.quiz_progress
  for delete using (public.is_admin());

drop policy if exists "fib_progress_own_rw" on public.fib_progress;
create policy "fib_progress_own_rw" on public.fib_progress
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "fib_progress_admin_ro" on public.fib_progress;
create policy "fib_progress_admin_ro" on public.fib_progress
  for select using (public.is_admin());

drop policy if exists "fib_progress_admin_delete" on public.fib_progress;
create policy "fib_progress_admin_delete" on public.fib_progress
  for delete using (public.is_admin());

-- ============================================================
-- activity_log — one row per (user, calendar day) they had the app open,
-- written client-side from Profile.tsx. Powers the day-streak feature;
-- badges are derived client-side from this plus quiz_progress/fib_progress,
-- no separate "earned badges" table needed.
-- ============================================================

create table if not exists public.activity_log (
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_date date not null,
  created_at timestamptz not null default now(),
  primary key (user_id, activity_date)
);

alter table public.activity_log enable row level security;

drop policy if exists "activity_log_own_rw" on public.activity_log;
create policy "activity_log_own_rw" on public.activity_log
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "activity_log_admin_ro" on public.activity_log;
create policy "activity_log_admin_ro" on public.activity_log
  for select using (public.is_admin());

-- ============================================================
-- sessions — lightweight metadata for the admin visibility toggle.
-- NOTE: this is a soft UI hide only. The site is a static SPA with no
-- server-side rendering, so every session page's code still ships to every
-- client regardless of this flag — it stops a casual student from
-- stumbling onto an unfinished session, it is NOT real access control.
-- ============================================================

create table if not exists public.sessions (
  id text primary key,
  title text not null,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.sessions enable row level security;

-- Readable by everyone, including anonymous visitors — Home.tsx needs this
-- for anyone browsing the (public) landing page.
drop policy if exists "sessions_select_all" on public.sessions;
create policy "sessions_select_all" on public.sessions
  for select using (true);

drop policy if exists "sessions_admin_write" on public.sessions;
create policy "sessions_admin_write" on public.sessions
  for all using (public.is_admin()) with check (public.is_admin());

insert into public.sessions (id, title) values
  ('session-1', 'Introduction to Networking'),
  ('session-2', 'Network Security Essentials'),
  ('session-3', 'Linux & the Command Line'),
  ('session-4', 'Web Fundamentals')
on conflict (id) do nothing;

-- ============================================================
-- One-time manual step, run AFTER trydepi16@gmail.com has signed up
-- through the app's /signup page (the trigger above needs the auth user to
-- exist first). Not run automatically — there's no admin until this runs.
-- ============================================================

-- update public.profiles set role = 'admin' where email = 'trydepi16@gmail.com';
