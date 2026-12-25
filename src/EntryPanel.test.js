// Verifies entry-field limits and actions for empty and populated lists.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let EntryPanel;

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  ({ default: EntryPanel } = await server.ssrLoadModule(resolve('src', 'EntryPanel.jsx')));
});

after(async () => {
  if (server) await server.close();
});

test('associates the character count with the entry field and keeps the entry count separate', () => {
  const markup = renderToStaticMarkup(createElement(EntryPanel, { entries: [], setEntries() {}, locked: false }));
  assert.match(markup, /<input(?=[^>]*id="draft")(?=[^>]*maxLength="20")(?=[^>]*aria-describedby="entry-character-count")[^>]*>/);
  assert.match(markup, /id="entry-character-count"[^>]*>0\/20<\/span>/);
  assert.match(markup, /<span>0\/50 entries<\/span>/);
});

test('disables list actions only when there are no entries', () => {
  const render = entries => renderToStaticMarkup(createElement(EntryPanel, { entries, setEntries() {}, locked: false }));
  const empty = render([]);
  const populated = render([{ id: 'one', name: 'Entry', active: false }]);
  for (const label of ['Reset all', 'Clear list']) {
    const button = new RegExp(`<button([^>]*)>(?:(?!<\\/button>)[\\s\\S])*?<\\/svg>${label}<\\/button>`);
    const emptyAttributes = empty.match(button)?.[1];
    const populatedAttributes = populated.match(button)?.[1];
    assert.ok(emptyAttributes, `${label} button exists`);
    assert.ok(populatedAttributes, `${label} button exists with entries`);
    assert.match(emptyAttributes, /\sdisabled=""/);
    assert.doesNotMatch(populatedAttributes, /\sdisabled=""/);
  }
});
