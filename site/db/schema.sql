-- Reply Desk backend schema (Supabase Postgres). Apply once in the Supabase SQL editor.
-- Owner rules enforced in DB defaults: 4–5★ auto ON, 3★/2★ OFF, 1★ always manual.

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  business_name text,
  plan text,
  status text not null default 'trial',          -- trial | active | cancelled | refunded
  freemius_user_id text,
  freemius_license_id text,
  google_sub text,                               -- Google OAuth subject (owner sign-in)
  invite_email text,                             -- Reply Desk Manager address shown on receipt
  voice_profile text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists locations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  google_location_id text not null,              -- accounts/{a}/locations/{l}
  name text not null,
  connected_at timestamptz not null default now(),
  unique (customer_id, google_location_id)
);

create table if not exists settings (
  customer_id uuid primary key references customers(id) on delete cascade,
  auto_45 boolean not null default true,         -- owner rule
  auto_3  boolean not null default false,        -- owner rule
  auto_2  boolean not null default false,        -- owner rule
  auto_1  boolean not null default false,        -- locked; API rejects true
  updated_at timestamptz not null default now(),
  constraint auto_1_locked check (auto_1 = false)
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  location_id uuid references locations(id) on delete set null,
  google_review_id text not null,
  stars smallint not null check (stars between 1 and 5),
  reviewer_name text,
  review_text text,
  review_time timestamptz,
  draft_reply text,
  posted_reply text,
  status text not null default 'new',            -- new | waiting_approval | approved | posted | skipped
  route text,                                    -- auto | manual
  route_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, google_review_id)
);

create table if not exists webhook_events (
  id bigserial primary key,
  event_type text,
  payload jsonb not null,
  received_at timestamptz not null default now()
);

create index if not exists reviews_customer_status on reviews (customer_id, status);

-- Row-level security: the anon key can read/write nothing directly; the serverless
-- functions use the service role key and enforce ownership themselves.
alter table customers enable row level security;
alter table locations enable row level security;
alter table settings enable row level security;
alter table reviews enable row level security;
alter table webhook_events enable row level security;
