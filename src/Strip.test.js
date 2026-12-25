// Checks slider and reel markers and centered card offsets.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let Strip;

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  ({ default: Strip } = await server.ssrLoadModule(resolve('src', 'Strip.jsx')));
});

after(async () => {
  if (server) await server.close();
});

const entries = [{ id: 'a', name: 'First' }, { id: 'b', name: 'Second' }];

test('slider renders a top marker without changing its centered offset', () => {
  const markup = renderToStaticMarkup(createElement(Strip, { entries, spin: null, seconds: 5, slider: true }));
  assert.match(markup, /strip-marker slider-marker/);
  assert.doesNotMatch(markup, /slot-marker-(left|right)/);
  assert.match(markup, /translateX\(-990px\)/);
});

test('slot reel renders left and right markers without changing its centered offset', () => {
  const markup = renderToStaticMarkup(createElement(Strip, { entries, spin: null, seconds: 5, vertical: true }));
  assert.match(markup, /strip-marker slot-marker-left/);
  assert.match(markup, /strip-marker slot-marker-right/);
  assert.doesNotMatch(markup, /slider-marker/);
  assert.match(markup, /translateY\(-450px\)/);
});
