-- Apply after the V9.1 renderer is deployed. Only new invitations use this pin.
-- Existing published version/template pins and customer data remain unchanged.
begin;
alter table public.published_invitations
  alter column presentation_version set default 'signature-v9.1';
notify pgrst, 'reload schema';
commit;
