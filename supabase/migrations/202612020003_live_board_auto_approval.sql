begin;

alter table public.invitation_gift_grants
  add column if not exists auto_approve_wishes boolean not null default false;

create or replace function public.submit_gift_guest_wish(
  p_demo uuid, p_id uuid, p_name text, p_message text, p_consent boolean, p_visitor text
) returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_minute timestamptz := date_trunc('minute', now());
  v_auto boolean;
  v_added integer;
begin
  -- Serialize settings changes, QR submissions and feed revision bumps for this board.
  select g.auto_approve_wishes into v_auto
    from public.invitation_gift_grants g
    join public.published_invitations p on p.demo_id = g.demo_id
    join public.customers c on c.id = p.customer_id
    where g.demo_id = p_demo and g.feature = 'live_board' and g.enabled
      and (g.expires_at is null or g.expires_at > now())
      and (p.expires_at is null or p.expires_at > now())
      and c.status in ('confirmed','completed')
    for update of g for share of p, c;
  if not found then return 410; end if;

  if exists (select 1 from public.invitation_wishes where id = p_id and demo_id = p_demo)
    then return 200;
  end if;

  insert into public.invitation_gift_wish_limits as limits (demo_id, visitor_hash, minute_at, used)
    values (p_demo, p_visitor, v_minute, 1)
    on conflict (demo_id, visitor_hash) do update
      set used = case when limits.minute_at < v_minute then 1 else limits.used + 1 end,
          minute_at = v_minute
      where limits.minute_at < v_minute or limits.used < 30;
  if not found then return 429; end if;

  insert into public.invitation_wishes (id, demo_id, guest_name, message, live_consent, live_state)
    values (p_id, p_demo, p_name, p_message, p_consent,
      case when v_auto and p_consent is true then 'approved' else 'pending' end)
    on conflict (id) do nothing;
  get diagnostics v_added = row_count;

  if v_added = 1 and v_auto and p_consent is true then
    update public.invitation_gift_grants set feed_revision = feed_revision + 1
      where demo_id = p_demo and feature = 'live_board';
  end if;
  return 200;
end;
$$;

revoke all on function public.submit_gift_guest_wish(uuid, uuid, text, text, boolean, text) from public, anon, authenticated;
grant execute on function public.submit_gift_guest_wish(uuid, uuid, text, text, boolean, text) to service_role;

notify pgrst, 'reload schema';
commit;
