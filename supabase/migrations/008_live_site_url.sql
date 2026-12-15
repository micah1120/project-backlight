-- Client production website URL (studio dashboard quick link).

alter table public.client_projects
  add column if not exists live_site_url text;