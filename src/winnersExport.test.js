// Verifies text and CSV output, including spreadsheet formula protection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { winnersAsCsv, winnersAsText } from './winnersExport.js';

test('text export preserves the displayed order and results', () => {
  assert.equal(winnersAsText(['Alex won Phone', 'Zoë']), 'Alex won Phone\nZoë');
});

test('CSV export quotes commas, quotes and line breaks and preserves Unicode', () => {
  assert.equal(
    winnersAsCsv(['Zoë, "winner"', 'First\nSecond']),
    '\uFEFFResult\r\n"Zoë, ""winner"""\r\n"First\nSecond"\r\n'
  );
});

test('CSV export protects spreadsheet formula-like values', () => {
  assert.equal(
    winnersAsCsv(['=1+1', '  +SUM(A1)', '-1', '@name', '\tname', 'ordinary']),
    '\uFEFFResult\r\n"\'=1+1"\r\n"\'  +SUM(A1)"\r\n"\'-1"\r\n"\'@name"\r\n"\'\tname"\r\n"ordinary"\r\n'
  );
});
