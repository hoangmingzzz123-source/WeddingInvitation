-- Admin-only quotes and cash ledger. Deleting a customer must not erase receipts.
create table if not exists public.customer_orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid unique references public.customers(id) on delete set null,
  quoted_amount bigint not null default 0 check (quoted_amount between 0 and 1000000000),
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.customer_order_payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.customer_orders(id) on delete restrict,
  kind text not null check (kind in ('receipt','refund')),
  amount bigint not null check (amount between 1 and 1000000000),
  paid_on date not null default current_date,
  note text not null default '' check (char_length(note) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists customer_order_payments_order_date_idx on public.customer_order_payments(order_id,paid_on);
create index if not exists customer_order_payments_date_idx on public.customer_order_payments(paid_on);
-- Prevent refunding more than actually received; lock the related order for concurrent writes.
create or replace function public.check_customer_order_payment()
returns trigger language plpgsql set search_path = public, pg_temp as $$
declare net bigint;
begin
  perform 1 from public.customer_orders where id=new.order_id for update;
  if not found then raise exception 'Order not found' using errcode='23503'; end if;
  if exists (select 1 from public.customer_order_payments where id=new.id) then return new; end if;
  if new.kind='refund' then
    select coalesce(sum(case kind when 'receipt' then amount else -amount end),0) into net from public.customer_order_payments where order_id=new.order_id;
    if new.amount > net then raise exception 'Refund exceeds received amount' using errcode='23514'; end if;
  end if;
  return new;
end; $$;
drop trigger if exists check_customer_order_payment on public.customer_order_payments;
create trigger check_customer_order_payment before insert on public.customer_order_payments for each row execute function public.check_customer_order_payment();
alter table public.customer_orders enable row level security;
alter table public.customer_order_payments enable row level security;
revoke all on public.customer_orders, public.customer_order_payments from anon, authenticated;
grant select,insert,update on public.customer_orders to authenticated;
grant select,insert on public.customer_order_payments to authenticated;
drop policy if exists admin_read_orders on public.customer_orders;
create policy admin_read_orders on public.customer_orders for select to authenticated using (public.is_admin());
drop policy if exists admin_insert_orders on public.customer_orders;
create policy admin_insert_orders on public.customer_orders for insert to authenticated with check (public.is_admin());
drop policy if exists admin_update_orders on public.customer_orders;
create policy admin_update_orders on public.customer_orders for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_read_payments on public.customer_order_payments;
create policy admin_read_payments on public.customer_order_payments for select to authenticated using (public.is_admin());
drop policy if exists admin_insert_payments on public.customer_order_payments;
create policy admin_insert_payments on public.customer_order_payments for insert to authenticated with check (public.is_admin());
