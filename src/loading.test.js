// Checks the initial HTML placeholder and its accessible loading behavior.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('shows a themed skeleton before the app loads and respects reduced motion', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<div id="root">\s*<div role="status" aria-label="Loading Tuyokly">/);
  assert.match(html, /class="loading-layout" aria-hidden="true"/);
  assert.match(html, /class="loading-wheel"/);
  assert.match(html, /prefers-reduced-motion:\s*reduce/);
  assert.match(html, /<noscript>[\s\S]*Tuyokly needs JavaScript/);
});
