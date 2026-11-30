-- One invitation and one verified review per completed customer. No public table access.
create table if not exists public.service_reviews (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid unique references public.customers(id) on delete set null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  submitted_at timestamptz,
  display_name text not null default '' check (char_length(display_name)<=80),
  rating smallint check (rating between 1 and 5),
  message text not null default '' check (char_length(message)<=1200),
  consent boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  check (not published or (consent and submitted_at is not null))
);
alter table public.service_reviews enable row level security;
revoke all on public.service_reviews from public,anon,authenticated;
grant select,insert,update on public.service_reviews to service_role;
create or replace function public.issue_service_review(p_customer uuid,p_hash text)
returns boolean language plpgsql set search_path=public,pg_temp as $$
begin
 if not exists(select 1 from public.customers where id=p_customer and status='completed') then return false; end if;
 insert into public.service_reviews(customer_id,token_hash,expires_at) values(p_customer,p_hash,now()+interval '30 days')
 on conflict(customer_id) do update set token_hash=excluded.token_hash,expires_at=excluded.expires_at where service_reviews.submitted_at is null;
 return found;
end $$;
create or replace function public.submit_service_review(p_hash text,p_name text,p_rating smallint,p_message text,p_consent boolean)
returns boolean language plpgsql set search_path=public,pg_temp as $$
begin
 update public.service_reviews r set display_name=p_name,rating=p_rating,message=p_message,consent=p_consent,submitted_at=now()
 where r.token_hash=p_hash and r.submitted_at is null and r.expires_at>now() and exists(select 1 from public.customers c where c.id=r.customer_id and c.status='completed');
 return found;
end $$;
revoke execute on function public.issue_service_review(uuid,text),public.submit_service_review(text,text,smallint,text,boolean) from public,anon,authenticated;
grant execute on function public.issue_service_review(uuid,text),public.submit_service_review(text,text,smallint,text,boolean) to service_role;
notify pgrst,'reload schema';
