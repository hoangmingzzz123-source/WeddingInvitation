begin;
alter table public.published_invitations
  alter column presentation_version set default 'signature-v9.4';
commit;
