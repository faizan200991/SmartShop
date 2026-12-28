-- Draft foundation for a NEW, dedicated Supabase project. Not yet executed.
-- Deliberately read-only client access; mutations and checkout RPCs are later work.
begin;
create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, display_name text not null, role text not null default 'buyer' check (role in ('buyer','seller','admin')), created_at timestamptz not null default now());
create table public.products (id uuid primary key default gen_random_uuid(), seller_id uuid not null references public.profiles(id), name text not null check (length(trim(name))>0), description text not null default '', category text not null, price numeric(12,2) not null check(price>=0), stock integer not null default 0 check(stock>=0), image_url text, active boolean not null default true, created_at timestamptz not null default now());
create table public.orders (id uuid primary key default gen_random_uuid(), buyer_id uuid not null references public.profiles(id), status text not null default 'Pending' check(status in ('Pending','Confirmed','Shipped','Delivered')), created_at timestamptz not null default now());
create table public.order_items (id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id), product_id uuid not null references public.products(id), seller_id uuid not null references public.profiles(id), product_name text not null, unit_price numeric(12,2) not null check(unit_price>=0), quantity integer not null check(quantity>0));
create table public.reviews (id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id), buyer_id uuid not null references public.profiles(id), rating smallint not null check(rating between 1 and 5), comment text not null check(length(comment)<=500), created_at timestamptz not null default now());
create index products_seller_idx on public.products(seller_id);
create index orders_buyer_idx on public.orders(buyer_id);
create index order_items_order_idx on public.order_items(order_id);
create index order_items_seller_idx on public.order_items(seller_id);
create index reviews_product_idx on public.reviews(product_id);
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
revoke all on public.profiles,public.products,public.orders,public.order_items,public.reviews from anon,authenticated;
grant select on public.products to anon,authenticated;
grant select on public.profiles,public.orders,public.order_items,public.reviews to authenticated;
create policy profiles_own on public.profiles for select to authenticated using (id=(select auth.uid()));
create policy products_catalog on public.products for select to anon,authenticated using (active);
create policy products_own on public.products for select to authenticated using (seller_id=(select auth.uid()));
create policy orders_own on public.orders for select to authenticated using (buyer_id=(select auth.uid()));
create policy items_own on public.order_items for select to authenticated using (seller_id=(select auth.uid()) or exists(select 1 from public.orders o where o.id=order_id and o.buyer_id=(select auth.uid())));
create policy reviews_own on public.reviews for select to authenticated using (buyer_id=(select auth.uid()));
-- No browser role can insert/update/delete or promote itself. Admin rights, auth profile provisioning, trusted transactional checkout, seller fulfillment and RLS tests must be implemented before exposing a real backend.
commit;
