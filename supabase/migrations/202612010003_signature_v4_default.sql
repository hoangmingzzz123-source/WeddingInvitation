-- Apply AFTER the application supporting V1, V2, V3 and V4 is deployed.
-- Requires 202612010001_pin_invitation_presentation.sql to have run.
-- Existing rows, links and the immutable-pin trigger remain unchanged.
begin;
alter table public.published_invitations
  alter column presentation_version set default 'signature-v4';
notify pgrst, 'reload schema';
commit;
