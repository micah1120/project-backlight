-- Run in Supabase SQL Editor (Dashboard → SQL) or via Supabase CLI.

create table if not exists studio_submissions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (
    kind in (
      'project_inquiry',
      'agreement_commercial',
      'agreement_community',
      'schedule_call'
    )
  ),
  payload jsonb not null default '{}'::jsonb,
  client_email text,
  project_title text,
  quote_total numeric,
  created_at timestamptz not null default now()
);

create index if not exists studio_submissions_kind_created_idx
  on studio_submissions (kind, created_at desc);

create index if not exists studio_submissions_email_idx
  on studio_submissions (lower(client_email));

create table if not exists client_projects (
  id text primary key,
  email text not null,
  project_title text not null,
  quote_total numeric not null default 0,
  name text,
  phone text,
  business_name text,
  service_type text,
  setup_fee numeric,
  deposit_due numeric,
  estimated_timeline text,
  quote_line_items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create unique index if not exists client_projects_email_title_idx
  on client_projects (lower(email), lower(project_title));

create table if not exists studio_payments (
  id uuid primary key default gen_random_uuid(),
  stripe_session_id text not null unique,
  receipt_id text,
  amount_cents integer,
  currency text not null default 'usd',
  client_email text,
  project_title text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Service role (server API) bypasses RLS. Do not expose service key to the browser.
alter table studio_submissions enable row level security;
alter table client_projects enable row level security;
alter table studio_payments enable row level security;