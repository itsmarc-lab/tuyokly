// Tests winner sequence numbering, redraw replacement, and legacy migration.
import test from 'node:test';
import assert from 'node:assert/strict';
import { addWinner, normalizeWinnerHistory } from './winners.js';

test('preserves sequence numbers as old results are dropped and after a redraw', () => {
  let history = [];
  for (let i = 1; i <= 25; i++) history = addWinner(history, `Entry ${i}`, false);
  assert.equal(history.length, 20);
  assert.equal(history[0].number, 25);
  assert.equal(history[19].number, 6);
  const beforeRedraw = history;
  const discarded = addWinner(history, 'Discarded', true);
  const redraw = addWinner(beforeRedraw, 'Replacement', false);
  assert.equal(discarded[0].number, 26);
  assert.deepEqual(redraw[0], { label: 'Replacement', number: 26, hasPrize: false });
  assert.equal(addWinner([], 'New sequence', false)[0].number, 1);
});

test('clears legacy text history and retains new structured history', () => {
  assert.deepEqual(normalizeWinnerHistory(['Old winner']), []);
  const history = addWinner([], 'New winner', true);
  assert.equal(normalizeWinnerHistory(history), history);
});
