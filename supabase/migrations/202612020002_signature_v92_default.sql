-- Future handovers use the new receipt print and mobile layout.
-- Existing published invitations retain their pinned presentation.
begin;
alter table public.published_invitations
  alter column presentation_version set default 'signature-v9.2';
commit;
