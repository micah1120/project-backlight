-- Optional CRM contacts (merge with client_projects in the studio dashboard).

create table if not exists public.client_book (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  business_name text,
  notes text,
  status text not null default 'active' check (
    status in ('lead', 'active', 'past', 'partner')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists client_book_email_idx
  on public.client_book (lower(email));

alter table public.client_book enable row level security;