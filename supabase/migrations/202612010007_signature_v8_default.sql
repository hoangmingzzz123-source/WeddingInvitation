-- Apply after deploying the renderer supporting Signature V1–V8.
-- Existing handovers retain their immutable pins.
begin;
alter table public.published_invitations
  alter column presentation_version set default 'signature-v8';
notify pgrst, 'reload schema';
commit;
