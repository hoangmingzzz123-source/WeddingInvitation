begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wedding-memory-wall', 'wedding-memory-wall', false, 1572864, array['image/jpeg'])
on conflict (id) do nothing;

create table public.wedding_memory_photos (
  id uuid primary key,
  demo_id uuid not null references public.published_invitations(demo_id) on delete cascade,
  size_bytes integer not null check (size_bytes between 1 and 1572864),
  guest_name text not null check (char_length(guest_name) between 1 and 60),
  caption text not null check (char_length(caption) <= 140),
  state text not null default 'uploading' check (state in ('uploading','pending','approved','hidden','deleting')),
  created_at timestamptz not null default now()
);
create index wedding_memory_photos_wall_idx on public.wedding_memory_photos (demo_id, state, created_at desc, id);
create index wedding_memory_photos_cleanup_idx on public.wedding_memory_photos (created_at) where state in ('uploading','deleting');

-- Storage objects outlive a SQL cascade. Queue their removal using the Storage API.
create table public.wedding_memory_storage_cleanup (
  id uuid primary key,
  demo_id uuid not null,
  queued_at timestamptz not null default now()
);
create index wedding_memory_storage_cleanup_due_idx on public.wedding_memory_storage_cleanup (queued_at);

create function public.queue_wedding_memory_storage_cleanup()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.wedding_memory_storage_cleanup (id, demo_id) values (old.id, old.demo_id)
  on conflict (id) do nothing;
  return old;
end;
$$;
revoke all on function public.queue_wedding_memory_storage_cleanup() from public, anon, authenticated;
create trigger wedding_memory_storage_cleanup_after_delete
after delete on public.wedding_memory_photos
for each row execute function public.queue_wedding_memory_storage_cleanup();

create table public.wedding_booth_takes (
  demo_id uuid not null references public.published_invitations(demo_id) on delete cascade,
  device_hash text not null check (device_hash ~ '^[a-f0-9]{64}$'),
  download_hash text not null unique check (download_hash ~ '^[a-f0-9]{64}$'),
  image bytea not null check (octet_length(image) between 1 and 1572864),
  expires_at timestamptz not null,
  primary key (demo_id, device_hash)
);
create index wedding_booth_takes_expiry_idx on public.wedding_booth_takes (expires_at);

create table public.wedding_memory_rate (
  demo_id uuid not null references public.published_invitations(demo_id) on delete cascade,
  feature text not null check (feature in ('photo_booth','memory_wall')),
  visitor_hash text not null check (visitor_hash ~ '^[a-f0-9]{64}$'),
  minute_at timestamptz not null,
  used integer not null,
  primary key (demo_id, feature, visitor_hash)
);
create index wedding_memory_rate_expiry_idx on public.wedding_memory_rate (minute_at);

alter table public.wedding_memory_photos enable row level security;
alter table public.wedding_memory_storage_cleanup enable row level security;
alter table public.wedding_booth_takes enable row level security;
alter table public.wedding_memory_rate enable row level security;
revoke all on public.wedding_memory_photos, public.wedding_booth_takes, public.wedding_memory_rate, public.wedding_memory_storage_cleanup from public, anon, authenticated;
grant select, update, delete on public.wedding_memory_photos to service_role;
grant select, delete on public.wedding_booth_takes, public.wedding_memory_rate, public.wedding_memory_storage_cleanup to service_role;

create function public.memory_upload_allowed(p_demo uuid, p_feature text, p_visitor text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_slot timestamptz := date_trunc('minute', now());
begin
  if not exists (
    select 1 from public.invitation_gift_grants g
    join public.published_invitations p on p.demo_id = g.demo_id
    join public.customers c on c.id = p.customer_id
    where g.demo_id = p_demo and g.feature = p_feature and g.enabled
      and (g.expires_at is null or g.expires_at > now())
      and (p.expires_at is null or p.expires_at > now()) and c.status in ('confirmed','completed')
  ) then raise sqlstate 'PT410'; end if;

  insert into public.wedding_memory_rate as rate values (p_demo, p_feature, p_visitor, v_slot, 1)
  on conflict (demo_id, feature, visitor_hash) do update
  set used = case when rate.minute_at < v_slot then 1 else rate.used + 1 end, minute_at = v_slot
  where rate.minute_at < v_slot or rate.used < 30;
  return found;
end;
$$;

create function public.save_wedding_booth_take(p_demo uuid, p_device text, p_download text, p_image bytea, p_visitor text)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare v_until timestamptz := now() + interval '30 minutes';
begin
  if not public.memory_upload_allowed(p_demo, 'photo_booth', p_visitor) then raise sqlstate 'PT429'; end if;
  perform pg_advisory_xact_lock(hashtextextended('wedding-booth-take-quota', 0));
  delete from public.wedding_booth_takes where expires_at <= now();
  if not exists (select 1 from public.wedding_booth_takes where demo_id = p_demo and device_hash = p_device)
     and ((select count(*) from public.wedding_booth_takes where demo_id = p_demo) >= 150
       or (select count(*) from public.wedding_booth_takes) >= 500)
    then raise sqlstate 'PT429'; end if;
  insert into public.wedding_booth_takes (demo_id, device_hash, download_hash, image, expires_at)
  values (p_demo, p_device, p_download, p_image, v_until)
  on conflict (demo_id, device_hash) do update
    set download_hash = excluded.download_hash, image = excluded.image, expires_at = excluded.expires_at;
  return v_until;
end;
$$;

create function public.reserve_wedding_memory_photo(p_demo uuid, p_id uuid, p_size integer, p_name text, p_caption text, p_visitor text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.memory_upload_allowed(p_demo, 'memory_wall', p_visitor) then raise sqlstate 'PT429'; end if;
  perform pg_advisory_xact_lock(hashtextextended('wedding-memory-wall:' || p_demo::text, 0));
  if (select count(*) from public.wedding_memory_photos where demo_id = p_demo) >= 200
     or (select coalesce(sum(size_bytes), 0) from public.wedding_memory_photos where demo_id = p_demo) + p_size > 104857600
    then raise sqlstate 'PT429'; end if;
  insert into public.wedding_memory_photos (id, demo_id, size_bytes, guest_name, caption)
  values (p_id, p_demo, p_size, p_name, p_caption);
end;
$$;

create function public.purge_expired_wedding_booth()
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.wedding_booth_takes where expires_at <= now();
  delete from public.wedding_memory_rate where minute_at < now() - interval '1 day';
end;
$$;

revoke all on function public.memory_upload_allowed(uuid,text,text),
  public.save_wedding_booth_take(uuid,text,text,bytea,text),
  public.reserve_wedding_memory_photo(uuid,uuid,integer,text,text,text),
  public.purge_expired_wedding_booth() from public, anon, authenticated;
grant execute on function public.save_wedding_booth_take(uuid,text,text,bytea,text),
  public.reserve_wedding_memory_photo(uuid,uuid,integer,text,text,text),
  public.purge_expired_wedding_booth() to service_role;

notify pgrst, 'reload schema';
commit;
