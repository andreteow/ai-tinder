-- Schema for "the one who remembers". Run once in the Supabase SQL editor.
-- The app talks to these tables only from server routes using the service-role key.
-- Row Level Security is enabled with no policies, so the public anon key can read nothing.

create extension if not exists "pgcrypto";

-- Anonymous users: the id is generated in the browser and kept in localStorage.
create table if not exists public.users (
  id            uuid primary key,
  first_name    text not null,
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now()
);

-- Every right swipe is a match.
create table if not exists public.matches (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references public.users(id) on delete cascade,
  character_id  text not null,
  created_at    timestamptz not null default now(),
  unique (user_id, character_id)
);

-- Every message, both directions.
create table if not exists public.messages (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references public.users(id) on delete cascade,
  character_id  text not null,
  sender        text not null check (sender in ('user', 'character')),
  content       text not null,
  kind          text not null default 'chat' check (kind in ('chat', 'opener', 'return')),
  created_at    timestamptz not null default now()
);
create index if not exists messages_pair_time_idx on public.messages (user_id, character_id, created_at desc);

-- Durable facts he has learned about her, per character. Can be updated or deleted.
create table if not exists public.facts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.users(id) on delete cascade,
  character_id  text not null,
  category      text not null default 'other'
                check (category in ('identity','work','people','plans','worries','preferences','about_him','other')),
  text          text not null,
  learned_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists facts_pair_idx on public.facts (user_id, character_id);

-- Facts she deleted on the memory screen. Her messages are kept, so the app tells him to
-- treat these as never learned. Removed again if she tells him the same thing later.
create table if not exists public.forgotten (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.users(id) on delete cascade,
  character_id  text not null,
  text          text not null,
  forgotten_at  timestamptz not null default now()
);
create index if not exists forgotten_pair_idx on public.forgotten (user_id, character_id);

-- Rolling relationship summary, one row per user and character.
create table if not exists public.summaries (
  user_id       uuid not null references public.users(id) on delete cascade,
  character_id  text not null,
  summary       text not null default '',
  updated_at    timestamptz not null default now(),
  primary key (user_id, character_id)
);

-- Analytics events for day-1/7/14 return rates.
-- type: gate_passed | swipe | match | message_sent | session_start | memory_opened | fact_deleted
--       | link_created | link_restored (free text, so new types need no schema change)
create table if not exists public.events (
  id            bigint generated always as identity primary key,
  user_id       uuid not null,
  type          text not null,
  character_id  text,
  data          jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);
create index if not exists events_user_time_idx on public.events (user_id, created_at);
create index if not exists events_type_time_idx on public.events (type, created_at);

alter table public.users     enable row level security;
alter table public.matches   enable row level security;
alter table public.messages  enable row level security;
alter table public.facts     enable row level security;
alter table public.forgotten enable row level security;
alter table public.summaries enable row level security;
alter table public.events    enable row level security;

-- Example: day-7 return rate (users with a session_start 7+ days after gate_passed).
-- select count(distinct g.user_id) filter (where exists (
--   select 1 from public.events s where s.user_id = g.user_id and s.type = 'session_start'
--   and s.created_at >= g.created_at + interval '7 days')) * 1.0 / nullif(count(distinct g.user_id), 0)
-- from public.events g where g.type = 'gate_passed';
