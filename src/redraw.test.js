// Checks that redraw restores history, prize counts, and entry eligibility.
import test from 'node:test';
import assert from 'node:assert/strict';
import { undoDraw } from './redraw.js';

test('restores the previous history, prize and auto-disabled winner for a redraw', () => {
  const history = Array.from({ length: 20 }, (_, i) => `Winner ${i}`);
  const entries = [{ id: 'a', active: false }, { id: 'b', active: false }];
  const prizes = [{ id: 'p1', won: 0 }, { id: 'p2', won: 2 }];
  const restored = undoDraw(entries, prizes, {
    id: 'a', autoDisabled: true, awardedPrize: { id: 'p2', won: 1 },
    previousHistory: history, previousPrizeId: 'p2'
  });

  assert.deepEqual(restored.entries, [{ id: 'a', active: true }, { id: 'b', active: false }]);
  assert.deepEqual(restored.prizes, [{ id: 'p1', won: 0 }, { id: 'p2', won: 1 }]);
  assert.deepEqual(restored.history, history);
  assert.equal(restored.prizeId, 'p2');
  assert.equal(entries[0].active, false);
  assert.equal(prizes[1].won, 2);
});

test('leaves entries and prizes unchanged when neither was altered by the draw', () => {
  const entries = [{ id: 'a', active: true }];
  const prizes = [];
  const restored = undoDraw(entries, prizes, {
    id: 'a', autoDisabled: false, awardedPrize: null,
    previousHistory: [], previousPrizeId: null
  });
  assert.equal(restored.entries, entries);
  assert.equal(restored.prizes, prizes);
  assert.deepEqual(restored.history, []);
  assert.equal(restored.prizeId, null);
});
