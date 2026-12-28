-- FOG FILTER INITIAL DATABASE
-- Powered by IBRAHIMSON'S TECHNOLOGIES

create extension if not exists pgcrypto;

-- USER PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- SAVED PHOTO EDITS
create table if not exists public.saved_edits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled Edit',
  image_path text,
  preset_name text,
  intensity integer not null default 50
    check (intensity between 0 and 100),
  created_at timestamptz not null default now()
);

-- ENABLE ROW LEVEL SECURITY
alter table public.profiles enable row level security;
alter table public.saved_edits enable row level security;

-- PROFILE POLICIES
create policy "Users can view own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

create policy "Users can insert own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- SAVED EDIT POLICIES
create policy "Users can view own edits"
on public.saved_edits
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can create own edits"
on public.saved_edits
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update own edits"
on public.saved_edits
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete own edits"
on public.saved_edits
for delete
to authenticated
using (auth.uid() = user_id);
