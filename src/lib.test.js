// Tests ID generation and vibration behavior with browser APIs substituted.
import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { createId, startSpinVibration, vibrate } from './lib.js';

test('creates distinct IDs when randomUUID is unavailable on an HTTP origin', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    value: { getRandomValues: webcrypto.getRandomValues.bind(webcrypto) }
  });

  try {
    const first = createId();
    const second = createId();
    assert.match(first, /^[0-9a-f]{32}$/);
    assert.match(second, /^[0-9a-f]{32}$/);
    assert.notEqual(first, second);
  } finally {
    if (original) Object.defineProperty(globalThis, 'crypto', original);
    else delete globalThis.crypto;
  }
});

test('uses vibration when supported and does nothing when unavailable', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const patterns = [];
  try {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { vibrate: pattern => patterns.push(pattern) }
    });
    vibrate(25);
    vibrate(35);
    assert.deepEqual(patterns, [25, 35]);

    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} });
    assert.doesNotThrow(() => vibrate(25));
  } finally {
    if (original) Object.defineProperty(globalThis, 'navigator', original);
    else delete globalThis.navigator;
  }
});

test('pulses during a spin and stops when the spin ends', t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const patterns = [];
  let pulse;
  const timer = {};
  t.mock.method(globalThis, 'setInterval', (callback, delay) => {
    pulse = callback;
    assert.equal(delay, 350);
    return timer;
  });
  const clear = t.mock.method(globalThis, 'clearInterval', () => {});
  try {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { vibrate: pattern => patterns.push(pattern) }
    });
    const stop = startSpinVibration();
    pulse();
    pulse();
    assert.deepEqual(patterns, [20, 20]);
    stop();
    assert.equal(clear.mock.calls.length, 1);
    assert.equal(clear.mock.calls[0].arguments[0], timer);
  } finally {
    if (original) Object.defineProperty(globalThis, 'navigator', original);
    else delete globalThis.navigator;
  }
});
