-- Run after 001_studio_operations.sql.
-- Stores what a client has paid and the signed agreement, so a later
-- lookup can show the balance and the signed copy.

alter table client_projects
  add column if not exists amount_paid numeric not null default 0,
  add column if not exists signed_agreement jsonb;
