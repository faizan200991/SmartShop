import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
const home = readFileSync(new URL('../src/pages/Home.tsx', import.meta.url), 'utf8');
const productDetails = readFileSync(new URL('../src/pages/ProductDetails.tsx', import.meta.url), 'utf8');
const admin = readFileSync(new URL('../src/pages/AdminDashboard.tsx', import.meta.url), 'utf8');

const luminance = (hex) => {
  const channels = hex.match(/[a-f\d]{2}/gi).map(channel => parseInt(channel, 16) / 255);
  const [r, g, b] = channels.map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (foreground, background) => {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
};

test('brand, accent badge, and muted text colors meet 4.5:1 contrast', () => {
  const accent = css.match(/--color-accent: (#[a-f\d]{6})/)?.[1];
  for (const token of ['brand', 'brand-dark', 'accent']) {
    const color = css.match(new RegExp(`--color-${token}: (#[a-f\\d]{6})`))?.[1];
    assert.ok(color, `missing --color-${token}`);
    assert.ok(contrast(color, '#ffffff') >= 4.5, `${token} contrast on white`);
  }

  assert.ok(accent);
  assert.match(home, /bg-accent text-white/);
  assert.match(productDetails, /bg-accent text-white/);
  assert.ok(contrast('#ffffff', accent) >= 4.5, 'accent badge contrast');

  assert.match(css, /@layer utilities\s*\{\s*\.text-slate-400,\s*\.text-slate-300\s*\{\s*color: #475569;/);
  assert.ok(contrast('#475569', '#ffffff') >= 4.5);
  assert.ok(contrast('#475569', '#f8fafc') >= 4.5);
  assert.ok(contrast('#cbd5e1', '#0f172a') >= 4.5);
});

test('search, range, review, and admin form controls have accessible names', () => {
  assert.match(home, /aria-label=\{t\.home\.searchPlaceholder\}/);
  assert.match(home, /<label htmlFor="price-range"/);
  assert.match(home, /<input\s+id="price-range"/);
  assert.match(productDetails, /<textarea\s+aria-label=\{t\.reviews\.placeholder\}/);
  assert.match(admin, /aria-label="Search entries"/);
  assert.match(admin, /aria-label=\{`Update status for order \$\{order\.id\}`\}/);

  for (const id of [
    'profile-name', 'profile-email', 'profile-avatar',
    'new-product-name', 'new-product-price', 'new-product-category', 'new-product-image',
    'edit-product-name', 'edit-product-price', 'edit-product-category', 'edit-product-image',
  ]) {
    assert.match(admin, new RegExp(`<label htmlFor="${id}"`), `label for ${id}`);
    assert.match(admin, new RegExp(`<(?:input|select)\\s+id="${id}"`), `control ${id}`);
  }
});
