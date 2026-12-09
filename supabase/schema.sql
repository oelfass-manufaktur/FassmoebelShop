-- Fasswerk only. Run in a dedicated project; never against AutoPark.
create table if not exists public.fass_products (
 slug text primary key,
 data jsonb not null,
 price_cents integer not null check (price_cents > 0 and price_cents <= 10000000),
 stock integer not null check (stock between 0 and 100000),
 updated_at timestamptz not null default now()
);
create table if not exists public.fass_orders (
 id uuid primary key default gen_random_uuid(),
 request_id uuid unique not null,
 customer jsonb not null,
 lines jsonb not null,
 subtotal_cents integer not null,
 shipping_cents integer not null,
 total_cents integer not null,
 status text not null default 'pending_payment' check (status in ('pending_payment','capturing','paid','fulfilled','cancelled')),
 paypal_id text unique,
 capture_id text unique,
 created_at timestamptz not null default now()
);
alter table public.fass_products enable row level security;
alter table public.fass_orders enable row level security;
revoke all on public.fass_products, public.fass_orders from anon, authenticated;
grant select, insert, update, delete on public.fass_products, public.fass_orders to service_role;

create or replace function public.fass_create_order(p_request uuid, p_customer jsonb, p_lines jsonb, p_expected integer)
returns public.fass_orders language plpgsql security invoker set search_path = '' as $$
declare
 r public.fass_orders;
 item record;
 product public.fass_products;
 line jsonb;
 snapshot jsonb := '[]'::jsonb;
 subtotal integer := 0;
 shipping integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_request::text, 0));
 select * into r from public.fass_orders where request_id=p_request;
 if found then
   if r.customer <> p_customer or r.total_cents <> p_expected or (select jsonb_agg(jsonb_build_object('slug',x->>'slug','finish',x->>'finish','qty',(x->>'qty')::integer) order by x->>'slug',x->>'finish',(x->>'qty')::integer) from jsonb_array_elements(r.lines) x) <> (select jsonb_agg(jsonb_build_object('slug',x->>'slug','finish',x->>'finish','qty',(x->>'qty')::integer) order by x->>'slug',x->>'finish',(x->>'qty')::integer) from jsonb_array_elements(p_lines) x) then raise exception 'request_conflict'; end if;
   return r;
 end if;
 if jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) not between 1 and 30 then raise exception 'invalid_cart'; end if;
 for item in select x->>'slug' as slug, sum((x->>'qty')::integer) as qty
   from jsonb_array_elements(p_lines) x group by 1 order by 1
 loop
   select * into product from public.fass_products where slug=item.slug for update;
   if not found or item.qty < 1 or item.qty > product.stock then raise exception 'stock_changed'; end if;
   for line in select x from jsonb_array_elements(p_lines) x where x->>'slug'=item.slug loop
     if (line->>'qty')::integer not between 1 and 100 or not exists (
       select 1 from jsonb_array_elements(product.data->'finishes') f where f->>'name'=line->>'finish'
     ) then raise exception 'invalid_variant'; end if;
     snapshot := snapshot || jsonb_build_array(jsonb_build_object('slug',item.slug,'name',product.data->>'name','finish',line->>'finish','qty',(line->>'qty')::integer,'unit_cents',product.price_cents));
     subtotal := subtotal + product.price_cents * (line->>'qty')::integer;
   end loop;
   update public.fass_products set stock=stock-item.qty::integer, updated_at=now() where slug=item.slug;
 end loop;
 shipping := case when subtotal >= 50000 then 0 else 3900 end;
 if subtotal+shipping <> p_expected then raise exception 'price_changed'; end if;
 insert into public.fass_orders(request_id,customer,lines,subtotal_cents,shipping_cents,total_cents)
 values (p_request,p_customer,snapshot,subtotal,shipping,subtotal+shipping) returning * into r;
 return r;
end $$;
revoke all on function public.fass_create_order(uuid,jsonb,jsonb,integer) from public,anon,authenticated;
grant execute on function public.fass_create_order(uuid,jsonb,jsonb,integer) to service_role;

-- Release abandoned test orders only while no capture is underway.
create or replace function public.fass_cancel_order(p_order uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
declare r public.fass_orders; item record;
begin
 select * into r from public.fass_orders where id=p_order for update;
 if not found or r.status <> 'pending_payment' or r.created_at > now()-interval '30 minutes' then return false; end if;
 for item in select x->>'slug' as slug,sum((x->>'qty')::integer) as qty from jsonb_array_elements(r.lines) x group by 1 order by 1 loop
   update public.fass_products set stock=stock+item.qty::integer,updated_at=now() where slug=item.slug;
 end loop;
 update public.fass_orders set status='cancelled' where id=p_order;
 return true;
end $$;
revoke all on function public.fass_cancel_order(uuid) from public,anon,authenticated;
grant execute on function public.fass_cancel_order(uuid) to service_role;

-- Public read access only to catalog (no order access).
grant select on public.fass_products to anon, authenticated;
create policy fass_catalog_public_read on public.fass_products for select to anon, authenticated using (true);
