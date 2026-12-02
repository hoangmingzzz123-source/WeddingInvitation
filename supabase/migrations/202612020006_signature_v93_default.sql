-- Only new publications use the redesigned opening scenes.
begin;
alter table public.published_invitations
  alter column presentation_version set default 'signature-v9.3';
commit;
