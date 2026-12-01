-- Public catalogue prices only. Order quotes/payment records are untouched.
create table if not exists public.site_package_prices (
  id smallint primary key check (id = 1),
  basic_original integer not null default 109000 check (basic_original between 1000 and 1000000000),
  basic_sale integer check (basic_sale between 1000 and basic_original),
  premium_original integer not null default 159000 check (premium_original between 1000 and 1000000000),
  premium_sale integer check (premium_sale between 1000 and premium_original),
  diamond_original integer not null default 199000 check (diamond_original between 1000 and 1000000000),
  diamond_sale integer check (diamond_sale between 1000 and diamond_original),
  updated_at timestamptz not null default clock_timestamp()
);
insert into public.site_package_prices (id) values (1) on conflict (id) do nothing;
alter table public.site_package_prices enable row level security;
revoke all on public.site_package_prices from public, anon, authenticated;
grant select on public.site_package_prices to anon, authenticated;
grant update (basic_original, basic_sale, premium_original, premium_sale, diamond_original, diamond_sale) on public.site_package_prices to authenticated;
drop policy if exists public_read_package_prices on public.site_package_prices;
create policy public_read_package_prices on public.site_package_prices for select to anon, authenticated using (id=1);
drop policy if exists admin_update_package_prices on public.site_package_prices;
create policy admin_update_package_prices on public.site_package_prices for update to authenticated using (id=1 and public.is_admin()) with check (id=1 and public.is_admin());
create or replace function public.touch_site_package_prices() returns trigger language plpgsql set search_path=public,pg_temp as $$
begin new.updated_at := clock_timestamp(); return new; end; $$;
drop trigger if exists touch_site_package_prices on public.site_package_prices;
create trigger touch_site_package_prices before update on public.site_package_prices for each row execute function public.touch_site_package_prices();
