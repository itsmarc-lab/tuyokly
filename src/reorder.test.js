// Tests list reordering and cancelled or invalid drops.
import test from 'node:test';
import assert from 'node:assert/strict';
import { reorderById } from './reorder.js';

const items = [
  { id: 'a', name: 'First' },
  { id: 'b', name: 'Second' },
  { id: 'c', name: 'Third' }
];

test('moves items in either direction without changing the original list', () => {
  assert.deepEqual(reorderById(items, 'a', 'c').map(item => item.id), ['b', 'c', 'a']);
  assert.deepEqual(reorderById(items, 'c', 'a').map(item => item.id), ['c', 'a', 'b']);
  assert.deepEqual(items.map(item => item.id), ['a', 'b', 'c']);
});

test('ignores cancelled, missing, or unchanged drop targets', () => {
  assert.equal(reorderById(items, 'a', null), items);
  assert.equal(reorderById(items, 'missing', 'b'), items);
  assert.equal(reorderById(items, 'a', 'a'), items);
});
