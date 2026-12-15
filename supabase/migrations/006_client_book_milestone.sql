-- Run after 005_client_book.sql

alter table public.client_book
  add column if not exists milestone_stage text not null default 'pending' check (
    milestone_stage in ('pending', 'in_progress', 'completed')
  );