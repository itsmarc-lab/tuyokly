// Checks app rendering against saved data, prize states, and winner displays.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let App;
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  ({ default: App } = await server.ssrLoadModule(resolve('src', 'App.jsx')));
});

after(async () => {
  if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage);
  else delete globalThis.localStorage;
  if (server) await server.close();
});

function renderWithStorage(data) {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: key => Object.hasOwn(data, key) ? JSON.stringify(data[key]) : null }
  });
  return renderToStaticMarkup(createElement(App));
}

test('shows example entries and prizes on first use', () => {
  const markup = renderWithStorage({});
  for (let i = 1; i <= 5; i++) assert.match(markup, new RegExp(`>Group ${i}<`));
  assert.match(markup, />Phone</);
  assert.match(markup, />Laptop</);
  assert.match(markup, />Voucher</);
  assert.match(markup, />3 of 3 left</);
});

test('offers installation instructions even when no native install prompt is available', () => {
  const markup = renderWithStorage({});
  assert.match(markup, /<button[^>]*aria-label="Install for offline use"/);
  assert.match(markup, /<button[^>]*aria-label="Sound on"/);
});

test('preserves saved and cleared lists rather than restoring examples', () => {
  const markup = renderWithStorage({
    entries: [],
    prizes: [{ id: 'saved', name: 'Saved prize', qty: 2, won: 0 }]
  });
  assert.doesNotMatch(markup, />Group 1</);
  assert.doesNotMatch(markup, />Phone</);
  assert.match(markup, />Saved prize</);
  assert.match(markup, />2 of 2 left</);
});

test('provides a drawing-mode selector with the same choices as the buttons', () => {
  const markup = renderWithStorage({});
  assert.match(markup, /<select[^>]*aria-label="Drawing mode"/);
  for (const mode of ['Wheel', 'Slider', 'Slot reel']) {
    assert.match(markup, new RegExp(`<option value="${mode}"[^>]*>${mode}</option>`));
  }
  assert.match(markup, /<option value="Wheel" selected="">Wheel<\/option>/);
});

test('renders entry and prize cards with their existing actions and status', () => {
  const markup = renderWithStorage({
    entries: [{ id: 'a', name: 'Team A', active: true }, { id: 'b', name: 'Team B', active: false }],
    prizes: [{ id: 'p', name: 'Phone', qty: 1, won: 0 }, { id: 'v', name: 'Voucher', qty: 1, won: 1 }]
  });
  assert.match(markup, /class="list-card is-current"/);
  assert.match(markup, /class="list-card off"/);
  assert.match(markup, /aria-label="Reorder Team A"/);
  assert.match(markup, /aria-label="Disable Team A"/);
  assert.match(markup, /aria-label="Enable Team B"/);
  assert.match(markup, /aria-label="Remove Team B"/);
  assert.match(markup, /aria-label="Drawing Phone" aria-pressed="true"/);
  assert.match(markup, /<button(?=[^>]*aria-label="Draw Voucher")(?=[^>]*aria-pressed="false")(?=[^>]*\sdisabled="")[^>]*>/);
  assert.match(markup, /aria-label="Remove Voucher"/);
  assert.match(markup, />0 of 1 left</);
  assert.match(markup, /class="list-card-status is-active"><svg[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/svg>Active<\/span><\/div><span class="list-card-name">Team A<\/span>/);
  assert.match(markup, /class="list-card-status"><svg[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/svg>Disabled<\/span><\/div><span class="list-card-name">Team B<\/span>/);
  assert.match(markup, /class="list-card-status">All awarded<\/span>/);
  assert.match(markup, /class="prize-remaining">0 of 1 left<\/span><span class="list-card-status">All awarded<\/span><\/div><span class="list-card-name">Voucher<\/span>/);
});

test('does not mark an exhausted prize unavailable when auto-disable is off', () => {
  const markup = renderWithStorage({
    prizes: [{ id: 'v', name: 'Voucher', qty: 1, won: 1 }],
    autoOffPrize: false
  });
  assert.match(markup, />0 of 1 left</);
  assert.doesNotMatch(markup, />All awarded<\/span>/);
  assert.doesNotMatch(markup, /All prizes are given out/);
  assert.match(markup, /aria-label="Drawing Voucher" aria-pressed="true"/);
});

test('shows the all-awarded notice with an info icon above the prize list', () => {
  const markup = renderWithStorage({
    prizes: [{ id: 'v', name: 'Voucher', qty: 1, won: 1 }],
    autoOffPrize: true
  });
  assert.match(markup, /<p class="prize-notice" role="status"><svg[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/svg>All prizes are given out\. The next spin has no prize\.<\/p>[\s\S]*?<ul class="item-list">/);
});

test('shows the prize name count alongside the existing length limit', () => {
  const markup = renderWithStorage({});
  assert.match(markup, /<input(?=[^>]*aria-label="Prize name")(?=[^>]*aria-describedby="prize-character-count")(?=[^>]*maxLength="20")[^>]*>/);
  assert.match(markup, /id="prize-character-count"[^>]*>0\/20<\/span>/);
});

test('preserves previously saved prize names longer than the new limit', () => {
  const markup = renderWithStorage({
    prizes: [{ id: 'p', name: 'A previously saved long prize', qty: 1, won: 0 }]
  });
  assert.match(markup, />A previously saved long prize</);
});

test('shows stable sequence numbers when the prize list is empty', () => {
  const markup = renderWithStorage({
    prizes: [],
    history: [
      { label: 'Second', number: 8, hasPrize: false },
      { label: 'First', number: 7, hasPrize: false }
    ]
  });
  assert.match(markup, /aria-label="Order 8">8<\/span><span class="winner-badge">Second<\/span>/);
  assert.match(markup, /aria-label="Order 7">7<\/span><span class="winner-badge">First<\/span>/);
  assert.doesNotMatch(markup, /aria-label="Prize winner"/);
});

test('shows trophies only for prize-winning results when prizes are listed', () => {
  const markup = renderWithStorage({
    prizes: [{ id: 'p', name: 'Phone', qty: 1, won: 1 }],
    history: [
      { label: 'No prize', number: 2, hasPrize: false },
      { label: 'Winner won Phone', number: 1, hasPrize: true }
    ]
  });
  assert.equal((markup.match(/aria-label="Prize winner"/g) ?? []).length, 1);
  assert.match(markup, /<\/svg><span class="winner-badge">Winner won Phone<\/span>/);
  assert.doesNotMatch(markup, /aria-label="Order [12]"/);
});
