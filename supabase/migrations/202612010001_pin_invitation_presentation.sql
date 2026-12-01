-- Run only after the application supporting signature-v1 and signature-v2 is deployed.
-- Additive, preserves existing URLs, RSVP, wishes, data and expiry.
begin;
alter table public.published_invitations
  add column if not exists presentation_version text,
  add column if not exists presentation_template_id text,
  add column if not exists presentation_custom_template_id text;

-- Freeze the currently effective design for existing handovers exactly once.
update public.published_invitations p
set presentation_version = 'signature-v1',
    presentation_template_id = d.template_id,
    presentation_custom_template_id = d.payload->>'customTemplateId'
from public.invitation_demos d
where p.demo_id = d.id
  and p.presentation_version is null;

alter table public.published_invitations
  alter column presentation_version set default 'signature-v2',
  alter column presentation_version set not null,
  alter column presentation_template_id set not null;

create or replace function public.pin_published_invitation_presentation()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if TG_OP = 'INSERT' then
    select d.template_id, d.payload->>'customTemplateId'
      into new.presentation_template_id, new.presentation_custom_template_id
    from public.invitation_demos d
    where d.id = new.demo_id and d.customer_id = new.customer_id;
    if not found then raise exception 'Published invitation must reference its original demo'; end if;
    if new.presentation_version is null then new.presentation_version := 'signature-v2'; end if;
  elsif new.presentation_version is distinct from old.presentation_version
     or new.presentation_template_id is distinct from old.presentation_template_id
     or new.presentation_custom_template_id is distinct from old.presentation_custom_template_id
     or new.demo_id is distinct from old.demo_id
     or new.customer_id is distinct from old.customer_id then
    raise exception 'Published invitation presentation is pinned';
  end if;
  return new;
end;
$$;
drop trigger if exists pin_published_invitation_presentation on public.published_invitations;
create trigger pin_published_invitation_presentation
before insert or update on public.published_invitations
for each row execute function public.pin_published_invitation_presentation();
notify pgrst, 'reload schema';
commit;
