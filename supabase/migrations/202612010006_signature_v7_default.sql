-- Apply after the application supporting signatures V1–V7 is deployed.
-- Requires 202612010001_pin_invitation_presentation.sql.
-- No existing row or immutable handover pin is modified.
begin;
alter table public.published_invitations
  alter column presentation_version set default 'signature-v7';
notify pgrst, 'reload schema';
commit;
