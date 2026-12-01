-- Run only after the V9 renderer is deployed. Changes new inserts only.
-- Existing published version/template pins and customer data are unchanged.
begin;
alter table public.published_invitations
  alter column presentation_version set default 'signature-v9';
notify pgrst, 'reload schema';
commit;
