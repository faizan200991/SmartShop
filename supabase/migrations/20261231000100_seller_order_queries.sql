begin;

alter table public.orders
  add column customer_name text not null default '',
  add column phone text not null default '',
  add column address text not null default '';

create function public.get_seller_order_items()
returns table (
  order_id uuid,
  order_status text,
  ordered_at timestamptz,
  customer_name text,
  phone text,
  address text,
  item_id uuid,
  product_id uuid,
  product_name text,
  unit_price numeric(12,2),
  quantity integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    o.id,
    o.status,
    o.created_at,
    o.customer_name,
    o.phone,
    o.address,
    oi.id,
    oi.product_id,
    oi.product_name,
    oi.unit_price,
    oi.quantity
  from public.order_items as oi
  join public.orders as o on o.id = oi.order_id
  where (select auth.uid()) is not null
    and exists (
      select 1
      from public.profiles as p
      where p.id = (select auth.uid())
        and p.role = 'seller'
    )
    and oi.seller_id = (select auth.uid());
$$;

revoke all on function public.get_seller_order_items() from public, anon, authenticated;
grant execute on function public.get_seller_order_items() to authenticated;

commit;
