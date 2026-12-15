-- Studio project delivery pipeline (detail page milestone bar).

alter table public.client_projects
  add column if not exists pipeline_stage text check (
    pipeline_stage is null or pipeline_stage in (
      'client_intake',
      'signed_agreement',
      'retainer_paid',
      'project_design',
      'frontend_development',
      'backend_development',
      'client_dashboard',
      'project_completed'
    )
  ),
  add column if not exists client_dashboard_na boolean not null default false;