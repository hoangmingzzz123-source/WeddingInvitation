begin;

alter table public.invitation_gift_grants
  add column if not exists auto_approve_photos boolean not null default false;

-- Called after the server validates consent and successfully writes the private JPEG.
create or replace function public.finalize_wedding_memory_photo(p_demo uuid, p_photo uuid)
returns text language sql set search_path = '' as $$
  update public.wedding_memory_photos as photo
     set state = case when exists (
       select 1 from public.invitation_gift_grants as grant_row
       join public.published_invitations as publication on publication.demo_id = grant_row.demo_id
       join public.customers as customer on customer.id = publication.customer_id
       where grant_row.demo_id = p_demo
         and grant_row.feature = 'memory_wall'
         and grant_row.enabled
         and grant_row.auto_approve_photos
         and (grant_row.expires_at is null or grant_row.expires_at > now())
         and (publication.expires_at is null or publication.expires_at > now())
         and customer.status in ('confirmed', 'completed')
     ) then 'approved' else 'pending' end
   where photo.demo_id = p_demo and photo.id = p_photo and photo.state = 'uploading'
  returning photo.state;
$$;

revoke all on function public.finalize_wedding_memory_photo(uuid, uuid) from public, anon, authenticated;
grant execute on function public.finalize_wedding_memory_photo(uuid, uuid) to service_role;

notify pgrst, 'reload schema';
commit;
