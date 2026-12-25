// Checks footer branding, legal dialog triggers, and their disabled state.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let Footer;

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  ({ default: Footer } = await server.ssrLoadModule(resolve('src', 'Footer.jsx')));
});

after(async () => {
  if (server) await server.close();
});

test('shows the current year and privacy and terms dialog buttons', () => {
  const markup = renderToStaticMarkup(createElement(Footer));
  assert.match(markup, new RegExp(`© ${new Date().getFullYear()} · Tuyokly`));
  assert.match(markup, /<button[^>]*aria-haspopup="dialog"[^>]*>Privacy<\/button>/);
  assert.match(markup, /<button[^>]*aria-haspopup="dialog"[^>]*>Terms<\/button>/);
});

test('prevents legal dialogs from opening during a draw', () => {
  const markup = renderToStaticMarkup(createElement(Footer, { disabled: true }));
  assert.match(markup, /<button(?=[^>]*\sdisabled="")[^>]*>Privacy<\/button>/);
  assert.match(markup, /<button(?=[^>]*\sdisabled="")[^>]*>Terms<\/button>/);
});
