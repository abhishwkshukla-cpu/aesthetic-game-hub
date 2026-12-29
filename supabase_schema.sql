-- ============================================================================
-- AetherPlay — Supabase Schema (Single Source of Truth for Online Multiplayer)
-- Paste and run this entire script in the Supabase SQL Editor.
-- ============================================================================

-- 1. Rooms Table
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  game_type text not null check (game_type in ('uno', 'chess', 'brain-dice', 'dots-boxes')),
  status text not null default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  host_id text not null,
  max_players int not null default 4,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Room Players Table
create table if not exists public.room_players (
  id uuid primary key default gen_random_uuid(),
  room_code text not null references public.rooms(code) on delete cascade,
  player_id text not null,
  player_name text not null,
  is_host boolean not null default false,
  is_ready boolean not null default false,
  seat_index int not null default 0,
  joined_at timestamptz not null default now(),
  unique (room_code, player_id)
);

-- 3. Game States Table (Single Source of Truth)
create table if not exists public.game_states (
  room_code text primary key references public.rooms(code) on delete cascade,
  game_type text not null check (game_type in ('uno', 'chess', 'brain-dice', 'dots-boxes')),
  state jsonb not null default '{}'::jsonb,
  version int not null default 1,
  updated_at timestamptz not null default now()
);

-- 4. Indexes for fast lookups
create index if not exists idx_rooms_code on public.rooms(code);
create index if not exists idx_room_players_room_code on public.room_players(room_code);
create index if not exists idx_game_states_room_code on public.game_states(room_code);

-- 5. Enable Row Level Security (RLS) with open public lobby policies
-- (Allows frictionless anonymous / guest multiplayer without mandatory login)
alter table public.rooms enable row level security;
alter table public.room_players enable row level security;
alter table public.game_states enable row level security;

drop policy if exists "Public rooms access" on public.rooms;
create policy "Public rooms access"
  on public.rooms for all
  using (true)
  with check (true);

drop policy if exists "Public room_players access" on public.room_players;
create policy "Public room_players access"
  on public.room_players for all
  using (true)
  with check (true);

drop policy if exists "Public game_states access" on public.game_states;
create policy "Public game_states access"
  on public.game_states for all
  using (true)
  with check (true);

-- 6. Grant table permissions to anon & authenticated roles
grant usage on schema public to anon, authenticated;
grant all on table public.rooms, public.room_players, public.game_states to anon, authenticated;

-- 7. Enable Supabase Realtime on all 3 tables
alter publication supabase_realtime add table public.rooms;
alter publication supabase_realtime add table public.room_players;
alter publication supabase_realtime add table public.game_states;
