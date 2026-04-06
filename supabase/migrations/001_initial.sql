-- =============================================================
-- 001_initial.sql  --  Run this once in the Supabase SQL editor
-- Requires the PostGIS extension (Database -> Extensions -> PostGIS)
-- =============================================================

-- ----------------------------------------------------------------
-- 0. PostGIS extension (idempotent)
-- ----------------------------------------------------------------
create extension if not exists postgis;

-- ----------------------------------------------------------------
-- 1. profiles
-- ----------------------------------------------------------------
create table if not exists public.profiles (
  id           uuid primary key references auth.users on delete cascade,
  display_name text,
  bio          text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- auto-create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- RLS policies: users can read/update their own profile
create policy "profiles: owner read"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: owner update"
  on public.profiles for update
  using (auth.uid() = id);

-- public read of other profiles (needed for nearby feed)
create policy "profiles: public read for nearby"
  on public.profiles for select
  using (true);

-- ----------------------------------------------------------------
-- 2. user_locations
-- ----------------------------------------------------------------
create table if not exists public.user_locations (
  user_id    uuid primary key references auth.users on delete cascade,
  geog       geography(Point, 4326) not null,
  updated_at timestamptz not null default now()
);

alter table public.user_locations enable row level security;

-- Spatial index for fast nearby queries
create index if not exists user_locations_geog_idx
  on public.user_locations using gist (geog);

create policy "locations: owner upsert"
  on public.user_locations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Others can read locations for nearby feed (filtered by blocks in query)
create policy "locations: read for nearby"
  on public.user_locations for select
  using (true);

-- ----------------------------------------------------------------
-- 3. messages
-- ----------------------------------------------------------------
create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  from_user  uuid not null references auth.users on delete cascade,
  to_user    uuid not null references auth.users on delete cascade,
  body       text not null,
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;

create index if not exists messages_from_user_idx on public.messages (from_user);
create index if not exists messages_to_user_idx   on public.messages (to_user);
create index if not exists messages_thread_idx    on public.messages (least(from_user::text, to_user::text), greatest(from_user::text, to_user::text), created_at);

create policy "messages: sender or receiver can read"
  on public.messages for select
  using (auth.uid() = from_user or auth.uid() = to_user);

create policy "messages: sender can insert"
  on public.messages for insert
  with check (auth.uid() = from_user);

-- ----------------------------------------------------------------
-- 4. blocks
-- ----------------------------------------------------------------
create table if not exists public.blocks (
  blocker    uuid not null references auth.users on delete cascade,
  blocked    uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked)
);

alter table public.blocks enable row level security;

create index if not exists blocks_blocker_idx on public.blocks (blocker);
create index if not exists blocks_blocked_idx on public.blocks (blocked);

create policy "blocks: owner can manage"
  on public.blocks for all
  using (auth.uid() = blocker)
  with check (auth.uid() = blocker);

-- Others can check if they are blocked (needed to filter yourself from results)
create policy "blocks: read where blocked = self"
  on public.blocks for select
  using (auth.uid() = blocked);
