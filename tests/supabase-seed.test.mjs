import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const seed = readFileSync(new URL('../supabase/seed.sql', import.meta.url), 'utf8');
const config = readFileSync(new URL('../supabase/config.toml', import.meta.url), 'utf8');

test('Supabase reset automatically applies the local seed', () => {
  assert.match(config, /\[db\.seed\]\s+enabled = true/);
  assert.match(config, /sql_paths = \["\.\/seed\.sql"\]/);
});

test('seed refuses databases without the default local development JWT secret', () => {
  assert.match(seed, /current_setting\('app\.settings\.jwt_secret', true\) is distinct from/);
  assert.match(seed, /raise exception 'SmartShop demo seed is restricted to the default local Supabase development database'/);
});

test('seed uses fixed fictional fixtures and upserts every seeded table', () => {
  const tables = ['auth.users', 'public.profiles', 'public.products', 'public.orders', 'public.order_items', 'public.reviews'];
  for (const table of tables) {
    const insert = seed.match(new RegExp(`insert into ${table.replace('.', '\\.')}[\\s\\S]*?;`))?.[0];
    assert.ok(insert, `${table} should be inserted with a deterministic upsert`);
    assert.match(insert, /on conflict \(id\) do update set/);
  }
  assert.equal((seed.match(/on conflict \(id\) do update set/g) ?? []).length, tables.length);
  assert.deepEqual(
    new Set([...seed.matchAll(/'([0-9a-f-]{36})'/g)].map(([, id]) => id)),
    new Set([
      '00000000-0000-4000-8000-000000000001',
      '00000000-0000-4000-8000-000000000002',
      '00000000-0000-4000-8000-000000000003',
      '10000000-0000-4000-8000-000000000001',
      '10000000-0000-4000-8000-000000000002',
      '20000000-0000-4000-8000-000000000001',
      '20000000-0000-4000-8000-000000000002',
      '30000000-0000-4000-8000-000000000001',
      '30000000-0000-4000-8000-000000000002',
      '30000000-0000-4000-8000-000000000003',
      '40000000-0000-4000-8000-000000000001',
    ]),
  );
  assert.match(seed, /example\.invalid/);
  assert.match(seed, /2026-01-0[1-4] 12:00:00\+00/);
  assert.doesNotMatch(seed, /gen_random_uuid|now\(\)/i);
  assert.doesNotMatch(seed, /service[_ -]?role|password\s*[:=]\s*['"][^'"]+/i);
});
