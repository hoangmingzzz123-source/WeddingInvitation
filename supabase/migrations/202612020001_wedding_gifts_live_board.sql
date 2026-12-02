begin;

create table public.invitation_gift_grants (
  demo_id uuid not null references public.published_invitations(demo_id) on delete cascade,
  feature text not null check (feature in ('live_board','memory_wall','photo_booth','guestbook','wish_book')),
  enabled boolean not null default false,
  source text not null default 'manual' check (source in ('manual','package','promotion','purchase')),
  expires_at timestamptz,
  max_visible integer not null default 8 check (max_visible between 2 and 20),
  interval_seconds integer not null default 10 check (interval_seconds between 6 and 24),
  team_letter text not null default '' check (char_length(team_letter) <= 1200),
  display_token_hash text unique check (display_token_hash ~ '^[0-9a-f]{64}$'),
  feed_revision bigint not null default 0,
  primary key (demo_id, feature),
  check (enabled or display_token_hash is null)
);

create table public.invitation_gift_wish_limits (
  demo_id uuid not null references public.published_invitations(demo_id) on delete cascade,
  visitor_hash text not null check (visitor_hash ~ '^[0-9a-f]{64}$'),
  minute_at timestamptz not null,
  used integer not null check (used between 1 and 30),
  primary key (demo_id, visitor_hash)
);

alter table public.invitation_wishes
  add column live_consent boolean,
  add column live_state text not null default 'pending' check (live_state in ('pending','approved','hidden')),
  add constraint invitation_wishes_live_consent_check check (live_state <> 'approved' or live_consent is distinct from false);

create index invitation_wishes_live_display_idx on public.invitation_wishes (demo_id, id) where live_state = 'approved';
create index invitation_wishes_gift_review_idx on public.invitation_wishes (demo_id, created_at desc, id desc);

alter table public.invitation_gift_grants enable row level security;
alter table public.invitation_gift_wish_limits enable row level security;
revoke all on public.invitation_gift_grants, public.invitation_gift_wish_limits from public, anon, authenticated;
grant all on public.invitation_gift_grants, public.invitation_gift_wish_limits to service_role;

create function public.bump_gift_wish_feed() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (tg_op = 'DELETE' and old.live_state = 'approved')
    or (tg_op = 'UPDATE' and (old.live_state = 'approved' or new.live_state = 'approved')) then
    update public.invitation_gift_grants
      set feed_revision = feed_revision + 1
      where demo_id = old.demo_id and feature = 'live_board';
  end if;
  return null;
end;
$$;

revoke all on function public.bump_gift_wish_feed() from public, anon, authenticated;
create trigger invitation_gift_wish_feed
  after update of live_state, guest_name, message or delete on public.invitation_wishes
  for each row execute function public.bump_gift_wish_feed();

create function public.submit_gift_guest_wish(
  p_demo uuid, p_id uuid, p_name text, p_message text, p_consent boolean, p_visitor text
) returns integer language plpgsql security definer set search_path = '' as $$
declare v_minute timestamptz := date_trunc('minute', now());
begin
  -- Hold the grant while checking expiry and writing so a concurrent revocation wins or waits.
  perform 1 from public.invitation_gift_grants g
    join public.published_invitations p on p.demo_id = g.demo_id
    join public.customers c on c.id = p.customer_id
    where g.demo_id = p_demo and g.feature = 'live_board' and g.enabled
      and (g.expires_at is null or g.expires_at > now())
      and (p.expires_at is null or p.expires_at > now())
      and c.status in ('confirmed','completed')
    for share of g, p, c;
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

  insert into public.invitation_wishes (id, demo_id, guest_name, message, live_consent)
    values (p_id, p_demo, p_name, p_message, p_consent)
    on conflict (id) do nothing;
  return 200;
end;
$$;

revoke all on function public.submit_gift_guest_wish(uuid, uuid, text, text, boolean, text) from public, anon, authenticated;
grant execute on function public.submit_gift_guest_wish(uuid, uuid, text, text, boolean, text) to service_role;

notify pgrst, 'reload schema';
commit;
