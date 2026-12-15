-- Allow newer submission kinds (contact, quiz, community) in studio_submissions.

alter table studio_submissions drop constraint if exists studio_submissions_kind_check;

alter table studio_submissions add constraint studio_submissions_kind_check check (
  kind in (
    'project_inquiry',
    'agreement_commercial',
    'agreement_community',
    'schedule_call',
    'contact',
    'quiz_lead',
    'community_inquiry'
  )
);