-- Private temporary draft images. No public storage policy or anonymous table grants.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('studio-draft-images','studio-draft-images',false,15728640,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
create table if not exists public.studio_draft_images (
 id uuid primary key, token_hash text not null unique, quota_hash text not null,
 mime text not null check(mime in('image/jpeg','image/png','image/webp')),
 original_size integer not null check(original_size between 1 and 15728640),
 original_path text not null unique, web_path text not null unique,
 ready boolean not null default false, created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '30 days'
);
alter table public.studio_draft_images enable row level security;
revoke all on public.studio_draft_images from public,anon,authenticated;
grant select,insert,update,delete on public.studio_draft_images to service_role;
create index if not exists studio_draft_quota on public.studio_draft_images(quota_hash,created_at);
create or replace function public.reserve_studio_draft_image(p_id uuid,p_hash text,p_quota text,p_mime text,p_size integer,p_original text,p_web text)
returns boolean language plpgsql set search_path=public,pg_temp as $$
begin
 perform pg_advisory_xact_lock(hashtextextended('studio-draft-image-quota',0));
 if (select count(*) from public.studio_draft_images where created_at>now()-interval '1 day' and quota_hash=p_quota)>=40
 or (select count(*) from public.studio_draft_images where created_at>now()-interval '1 day')>=150
 or (select count(*) from public.studio_draft_images)>=2000
 or (select coalesce(sum(original_size),0) from public.studio_draft_images)+p_size>524288000 then return false; end if;
 insert into public.studio_draft_images(id,token_hash,quota_hash,mime,original_size,original_path,web_path) values(p_id,p_hash,p_quota,p_mime,p_size,p_original,p_web);
 return true;
end $$;
revoke execute on function public.reserve_studio_draft_image(uuid,text,text,text,integer,text,text) from public,anon,authenticated;
grant execute on function public.reserve_studio_draft_image(uuid,text,text,text,integer,text,text) to service_role;
notify pgrst,'reload schema';
