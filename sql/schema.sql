-- TRIBE (tribeyours.com) — Supabase / PostgreSQL Schema
-- All reads & writes go through Next.js server routes using SUPABASE_SERVICE_ROLE_KEY.
-- Row Level Security (RLS) is enabled on every table with ZERO public read/write policies,
-- so applicant emails, WhatsApp numbers, handles, and unpublished venue addresses
-- can never be accessed directly from the browser.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Events (stores private exact_address server-side)
-- ---------------------------------------------------------------------------
create table if not exists public.events (
  id text primary key,
  title text not null,
  summary text not null,
  category text not null check (category in ('Social Sports', 'Nightlife', 'Unfiltered')),
  status text not null default 'upcoming' check (status in ('open', 'waitlist', 'upcoming', 'past')),
  date_label text,                    -- NULL renders as "To be announced"
  time_label text,                    -- NULL renders as "To be announced"
  neighborhood text,                  -- NULL renders as "To be announced"
  public_area_hint text not null,     -- Shown publicly before confirmation
  exact_address text,                 -- Revealed ONLY to confirmed guests
  dress_code text,
  entry_age int not null default 21 check (entry_age >= 21),
  age_note text,                      -- e.g. liquor licensing note
  capacity int check (capacity is null or capacity >= 1), -- NULL = to be announced
  price_note text,
  description text not null,
  image_url text not null,
  image_alt text not null,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Membership Applications (21+ enforced, email OR WhatsApp required)
-- ---------------------------------------------------------------------------
create table if not exists public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  pass_id text not null unique,
  name text not null check (char_length(trim(name)) between 2 and 80),
  age int not null check (age >= 21 and age <= 99),
  neighborhood text not null,
  ig_handle text not null unique check (ig_handle = lower(ig_handle) and ig_handle ~ '^[a-z0-9._]{2,30}$'),
  email text check (email is null or email = lower(email)),
  whatsapp text,
  friday_vibe text[] not null check (array_length(friday_vibe, 1) >= 1),
  referred_by text,
  consent_accepted boolean not null default false check (consent_accepted = true),
  consent_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'approved', 'waitlisted', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  check (
    (email is not null and char_length(trim(email)) > 0)
    or (whatsapp is not null and char_length(trim(whatsapp)) > 0)
  )
);

create index if not exists idx_applications_status_created
  on public.membership_applications (status, created_at desc);

create unique index if not exists idx_applications_email_unique
  on public.membership_applications (email)
  where email is not null;

-- ---------------------------------------------------------------------------
-- 3. Event RSVPs & Waitlist
-- ---------------------------------------------------------------------------
create table if not exists public.event_rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id text not null references public.events (id) on delete cascade,
  member_handle text not null check (member_handle = lower(member_handle) and member_handle ~ '^[a-z0-9._]{2,30}$'),
  email text check (email is null or email = lower(email)),
  whatsapp text,
  consent_accepted boolean not null default false check (consent_accepted = true),
  status text not null check (status in ('confirmed', 'waitlisted', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (event_id, member_handle),
  check (
    (email is not null and char_length(trim(email)) > 0)
    or (whatsapp is not null and char_length(trim(whatsapp)) > 0)
  )
);

create index if not exists idx_event_rsvps_event_status
  on public.event_rsvps (event_id, status, created_at asc);

-- ---------------------------------------------------------------------------
-- 4. Episode Drop Notifications (Unfiltered)
-- ---------------------------------------------------------------------------
create table if not exists public.episode_notifications (
  id uuid primary key default gen_random_uuid(),
  episode_id text not null,
  ig_handle text not null check (ig_handle = lower(ig_handle)),
  email text,
  whatsapp text,
  consent_accepted boolean not null default true check (consent_accepted = true),
  created_at timestamptz not null default now(),
  unique (episode_id, ig_handle)
);

-- ---------------------------------------------------------------------------
-- 5. Privacy / Data Deletion Requests
-- ---------------------------------------------------------------------------
create table if not exists public.data_requests (
  id uuid primary key default gen_random_uuid(),
  request_type text not null check (request_type in ('delete', 'access', 'correct')),
  ig_handle text,
  email text,
  whatsapp text,
  details text,
  status text not null default 'open' check (status in ('open', 'in_progress', 'completed')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 6. First-Party Funnel Analytics Events (anonymous session IDs only)
-- ---------------------------------------------------------------------------
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  event_name text not null,
  step int,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_event_name_created
  on public.analytics_events (event_name, created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security: DENY ALL public access (service_role bypasses RLS)
-- ---------------------------------------------------------------------------
alter table public.events enable row level security;
alter table public.membership_applications enable row level security;
alter table public.event_rsvps enable row level security;
alter table public.episode_notifications enable row level security;
alter table public.data_requests enable row level security;
alter table public.analytics_events enable row level security;

-- Drop any legacy permissive policies if re-running over an older schema
drop policy if exists "Allow anon insert membership_applications" on public.membership_applications;
drop policy if exists "Allow anon insert event_rsvps" on public.event_rsvps;

-- Explicitly revoke direct anon/authenticated access so applicant data can never leak
revoke all on public.events from anon, authenticated;
revoke all on public.membership_applications from anon, authenticated;
revoke all on public.event_rsvps from anon, authenticated;
revoke all on public.episode_notifications from anon, authenticated;
revoke all on public.data_requests from anon, authenticated;
revoke all on public.analytics_events from anon, authenticated;
