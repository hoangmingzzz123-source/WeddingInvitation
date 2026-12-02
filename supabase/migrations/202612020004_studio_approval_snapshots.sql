begin;

create table public.studio_approval_snapshots (
  demo_id uuid primary key references public.published_invitations(demo_id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  template_id text not null,
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  captured_at timestamptz not null default now(),
  capture_source text not null check (capture_source in ('publication', 'current'))
);
alter table public.studio_approval_snapshots enable row level security;
revoke all on public.studio_approval_snapshots from public, anon, authenticated, service_role;
grant select on public.studio_approval_snapshots to service_role;

create table public.studio_snapshot_restores (
  request_id uuid primary key,
  source_demo_id uuid not null references public.studio_approval_snapshots(demo_id) on delete cascade,
  restored_demo_id uuid not null unique references public.invitation_demos(id) on delete cascade
);
alter table public.studio_snapshot_restores enable row level security;
revoke all on public.studio_snapshot_restores from public, anon, authenticated, service_role;

create index if not exists studio_draft_expiry_idx on public.studio_draft_images (expires_at, id);

create function public.write_studio_approval_snapshot(p_demo uuid, p_customer uuid, p_source text)
returns void language sql security definer set search_path = '' as $$
  insert into public.studio_approval_snapshots (demo_id, customer_id, template_id, payload, capture_source)
  select p.demo_id, p.customer_id, coalesce(p.presentation_template_id, d.template_id),
    coalesce((
      select jsonb_object_agg(key, value)
      from jsonb_each(d.payload)
      where key in ('brideName','groomName','weddingDate','weddingTime','venue','address','message','coverUrl','photos')
    ), '{}'::jsonb)
    || jsonb_build_object('customTemplateId', p.presentation_custom_template_id)
    || case when jsonb_typeof(d.payload->'studio') = 'object'
      then jsonb_build_object('studio', (d.payload->'studio') - 'guests' || '{"guests":[]}'::jsonb)
      else '{}'::jsonb end,
    p_source
  from public.published_invitations p
  join public.invitation_demos d on d.id = p.demo_id and d.customer_id = p.customer_id
  where p.demo_id = p_demo and p.customer_id = p_customer
  on conflict (demo_id) do nothing;
$$;
revoke all on function public.write_studio_approval_snapshot(uuid, uuid, text) from public, anon, authenticated, service_role;

create function public.capture_studio_publication()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.write_studio_approval_snapshot(new.demo_id, new.customer_id, 'publication');
  return new;
end;
$$;
revoke all on function public.capture_studio_publication() from public, anon, authenticated, service_role;
create trigger capture_studio_publication
after insert on public.published_invitations
for each row execute function public.capture_studio_publication();

create function public.capture_current_studio_snapshot(p_demo uuid, p_customer uuid)
returns void language sql security definer set search_path = '' as $$
  select public.write_studio_approval_snapshot(p_demo, p_customer, 'current');
$$;
revoke all on function public.capture_current_studio_snapshot(uuid, uuid) from public, anon, authenticated;
grant execute on function public.capture_current_studio_snapshot(uuid, uuid) to service_role;

create function public.restore_studio_snapshot(p_demo uuid, p_customer uuid, p_request uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  saved public.studio_approval_snapshots%rowtype;
  restored uuid;
begin
  select * into saved from public.studio_approval_snapshots
    where demo_id = p_demo and customer_id = p_customer;
  if not found then raise sqlstate 'PT404' using message = 'Không tìm thấy bản chốt Studio.'; end if;

  perform pg_advisory_xact_lock(hashtextextended(p_request::text, 0));
  if exists (select 1 from public.studio_snapshot_restores where request_id = p_request and source_demo_id <> p_demo) then
    raise sqlstate 'PT409' using message = 'Mã yêu cầu khôi phục đã được sử dụng.';
  end if;
  select restored_demo_id into restored from public.studio_snapshot_restores where request_id = p_request;
  if found then return restored; end if;

  -- A published demo is a private preview by token. An official link has its own table.
  insert into public.invitation_demos (customer_id, template_id, payload, status, expires_at)
    values (saved.customer_id, saved.template_id, saved.payload, 'published', now() + interval '7 days')
    returning id into restored;
  insert into public.studio_snapshot_restores(request_id, source_demo_id, restored_demo_id)
    values (p_request, p_demo, restored);
  return restored;
end;
$$;
revoke all on function public.restore_studio_snapshot(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.restore_studio_snapshot(uuid, uuid, uuid) to service_role;

notify pgrst, 'reload schema';
commit;
