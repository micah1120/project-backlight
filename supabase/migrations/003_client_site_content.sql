-- Optional per-client project: copy into the client's Supabase project.
-- Inline page CMS (text + image keys, public read, auth write).

create table if not exists public.site_content (
  content_key text primary key,
  text_value text,
  image_url text,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

create policy "site_content_public_read"
  on public.site_content for select
  to anon, authenticated
  using (true);

create policy "site_content_auth_write"
  on public.site_content for insert
  to authenticated
  with check (true);

create policy "site_content_auth_update"
  on public.site_content for update
  to authenticated
  using (true)
  with check (true);

-- Storage bucket: create "site-media" in Dashboard (public read).
-- Policy: authenticated users can upload; public can read objects.