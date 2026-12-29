import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const home = readFileSync(new URL('../src/pages/Home.tsx', import.meta.url), 'utf8');

test('homepage banner images use bundled local assets', () => {
  const banners = [...home.matchAll(/image: "(\/demo\/hero-\d\.svg)"/g)].map(([, image]) => image);

  assert.equal(banners.length, 4);
  for (const image of banners) {
    assert.ok(existsSync(new URL(`../public${image}`, import.meta.url)), `${image} exists`);
  }
  assert.doesNotMatch(home, /images\.unsplash\.com/);
  assert.match(home, /src = "\/demo\/hero-1\.svg"/);
  assert.match(home, /src = "\/demo\/product-fallback\.svg"/);
});
