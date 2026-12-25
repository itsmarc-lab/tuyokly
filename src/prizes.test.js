// Tests prize availability, list order, and manual selection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { findCurrentPrize } from './prizes.js';
import { reorderById } from './reorder.js';

const prizes = [
  { id: 'a', name: 'First', qty: 1, won: 0 },
  { id: 'b', name: 'Second', qty: 2, won: 0 },
  { id: 'c', name: 'Finished', qty: 1, won: 1 }
];

test('list order determines the first available prize after reordering', () => {
  const reordered = reorderById(prizes, 'b', 'a');
  assert.equal(findCurrentPrize(reordered, null, true).id, 'b');
  assert.equal(findCurrentPrize([prizes[2], prizes[0]], null, true).id, 'a');
});

test('manual selection overrides order unless it is missing or exhausted', () => {
  assert.equal(findCurrentPrize(prizes, 'b', true).id, 'b');
  assert.equal(findCurrentPrize(prizes, 'c', true).id, 'a');
  assert.equal(findCurrentPrize(prizes, 'removed', true).id, 'a');
  assert.equal(findCurrentPrize([prizes[2]], null, true), undefined);
});

test('disabling auto-off keeps exhausted prizes eligible', () => {
  assert.equal(findCurrentPrize(prizes, 'c', false).id, 'c');
  assert.equal(findCurrentPrize([prizes[2], prizes[0]], null, false).id, 'c');
});
