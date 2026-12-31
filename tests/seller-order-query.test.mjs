import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const migration = readFileSync(new URL('../supabase/migrations/20261231000100_seller_order_queries.sql', import.meta.url), 'utf8');

test('seller order query returns only line-item and fulfillment fields', () => {
  const returnedFields = migration.match(/returns table \(([\s\S]*?)\)\nlanguage sql/)?.[1]
    .split('\n')
    .map(field => field.trim().replace(/,$/, '').split(/\s+/)[0])
    .filter(Boolean);

  assert.deepEqual(returnedFields, [
    'order_id', 'order_status', 'ordered_at', 'customer_name', 'phone', 'address',
    'item_id', 'product_id', 'product_name', 'unit_price', 'quantity',
  ]);
  assert.match(migration, /add column customer_name text not null/);
  assert.match(migration, /add column phone text not null/);
  assert.match(migration, /add column address text not null/);
});

test('seller order query is restricted to the authenticated seller and its own lines', () => {
  assert.match(migration, /security definer\nset search_path = ''/);
  assert.match(migration, /p\.id = \(select auth\.uid\(\)\)\s+and p\.role = 'seller'/);
  assert.match(migration, /and oi\.seller_id = \(select auth\.uid\(\)\)/);
  assert.match(migration, /revoke all on function public\.get_seller_order_items\(\) from public, anon, authenticated/);
  assert.match(migration, /grant execute on function public\.get_seller_order_items\(\) to authenticated/);
});
