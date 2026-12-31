begin;

do $$
begin
  if current_setting('app.settings.jwt_secret', true) is distinct from
      'super-secret-jwt-token-with-at-least-32-characters-long' then
    raise exception 'SmartShop demo seed is restricted to the default local Supabase development database';
  end if;
end
$$;

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) values
  ('00000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'buyer@example.invalid', '', '2026-01-01 00:00:00+00', '{"provider":"email","providers":["email"]}', '{"display_name":"Fictional Buyer"}', '2026-01-01 00:00:00+00', '2026-01-01 00:00:00+00'),
  ('00000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'seller.one@example.invalid', '', '2026-01-01 00:00:00+00', '{"provider":"email","providers":["email"]}', '{"display_name":"Fictional Seller One"}', '2026-01-01 00:00:00+00', '2026-01-01 00:00:00+00'),
  ('00000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'seller.two@example.invalid', '', '2026-01-01 00:00:00+00', '{"provider":"email","providers":["email"]}', '{"display_name":"Fictional Seller Two"}', '2026-01-01 00:00:00+00', '2026-01-01 00:00:00+00')
on conflict (id) do update set
  aud = excluded.aud,
  role = excluded.role,
  email = excluded.email,
  encrypted_password = excluded.encrypted_password,
  email_confirmed_at = excluded.email_confirmed_at,
  raw_app_meta_data = excluded.raw_app_meta_data,
  raw_user_meta_data = excluded.raw_user_meta_data,
  created_at = excluded.created_at,
  updated_at = excluded.updated_at;

insert into public.profiles (id, display_name, role, created_at) values
  ('00000000-0000-4000-8000-000000000001', 'Fictional Buyer', 'buyer', '2026-01-01 00:00:00+00'),
  ('00000000-0000-4000-8000-000000000002', 'Fictional Seller One', 'seller', '2026-01-01 00:00:00+00'),
  ('00000000-0000-4000-8000-000000000003', 'Fictional Seller Two', 'seller', '2026-01-01 00:00:00+00')
on conflict (id) do update set
  display_name = excluded.display_name,
  role = excluded.role,
  created_at = excluded.created_at;

insert into public.products (
  id, seller_id, name, description, category, price, stock, active, created_at
) values
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'Demo Ceramic Mug', 'A fictional sample product for local development.', 'Home', 12.50, 20, true, '2026-01-01 00:00:00+00'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003', 'Demo Canvas Tote', 'A fictional sample product for local development.', 'Accessories', 18.00, 12, true, '2026-01-01 00:00:00+00')
on conflict (id) do update set
  seller_id = excluded.seller_id,
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  price = excluded.price,
  stock = excluded.stock,
  active = excluded.active,
  created_at = excluded.created_at;

insert into public.orders (
  id, buyer_id, status, customer_name, phone, address, created_at
) values
  ('20000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'Delivered', 'Fictional Buyer', '000-000-0000', '123 Demo Lane, Example City', '2026-01-02 12:00:00+00'),
  ('20000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 'Pending', 'Fictional Buyer', '000-000-0000', '123 Demo Lane, Example City', '2026-01-03 12:00:00+00')
on conflict (id) do update set
  buyer_id = excluded.buyer_id,
  status = excluded.status,
  customer_name = excluded.customer_name,
  phone = excluded.phone,
  address = excluded.address,
  created_at = excluded.created_at;

insert into public.order_items (
  id, order_id, product_id, seller_id, product_name, unit_price, quantity
) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'Demo Ceramic Mug', 12.50, 2),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003', 'Demo Canvas Tote', 18.00, 1),
  ('30000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003', 'Demo Canvas Tote', 18.00, 1)
on conflict (id) do update set
  order_id = excluded.order_id,
  product_id = excluded.product_id,
  seller_id = excluded.seller_id,
  product_name = excluded.product_name,
  unit_price = excluded.unit_price,
  quantity = excluded.quantity;

insert into public.reviews (
  id, product_id, buyer_id, rating, comment, created_at
) values
  ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 5, 'Fictional review for the local demo.', '2026-01-04 12:00:00+00')
on conflict (id) do update set
  product_id = excluded.product_id,
  buyer_id = excluded.buyer_id,
  rating = excluded.rating,
  comment = excluded.comment,
  created_at = excluded.created_at;

commit;
