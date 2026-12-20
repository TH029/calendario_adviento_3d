import test from 'node:test';
import assert from 'node:assert/strict';
import { ADVENT_DAYS, getAdventDay, TOTAL_ADVENT_DAYS } from './adventData';
import {
  formatProgressLabel,
  getOpenedCount,
  isDayOpened,
  loadOpenedDays,
  openAllDays,
  openDay,
  parseOpenedDays,
  resetDays,
  sanitizeOpenedDays,
  saveOpenedDays,
  STORAGE_KEY,
} from './adventState';

test('ADVENT_DAYS contains all 24 unique Spanish entries', () => {
  assert.equal(ADVENT_DAYS.length, TOTAL_ADVENT_DAYS);
  const seen = new Set<number>();
  for (const entry of ADVENT_DAYS) {
    assert.ok(entry.day >= 1 && entry.day <= 24);
    assert.ok(entry.title.trim().length > 0);
    assert.ok(entry.message.trim().length > 10);
    assert.ok(entry.challenge.trim().length > 10);
    seen.add(entry.day);
  }
  assert.equal(seen.size, 24);
});

test('getAdventDay clamps out-of-range inputs safely', () => {
  assert.equal(getAdventDay(0).day, 1);
  assert.equal(getAdventDay(-5).day, 1);
  assert.equal(getAdventDay(12).day, 12);
  assert.equal(getAdventDay(99).day, 24);
});

test('sanitizeOpenedDays deduplicates, sorts, and filters invalid values', () => {
  assert.deepEqual(sanitizeOpenedDays([5, 2, 5, 0, 25, 1.5, '3', null]), [2, 3, 5]);
  assert.deepEqual(sanitizeOpenedDays('not-an-array'), []);
});

test('parseOpenedDays handles corrupt JSON gracefully', () => {
  assert.deepEqual(parseOpenedDays(null), []);
  assert.deepEqual(parseOpenedDays('{broken'), []);
  assert.deepEqual(parseOpenedDays('[10, 2, 10]'), [2, 10]);
});

test('openDay, openAllDays, and resetDays transition state accurately', () => {
  let state: number[] = [];
  state = openDay(state, 4);
  state = openDay(state, 1);
  state = openDay(state, 4);
  assert.deepEqual(state, [1, 4]);
  assert.equal(isDayOpened(state, 4), true);
  assert.equal(isDayOpened(state, 7), false);
  assert.equal(getOpenedCount(state), 2);
  assert.equal(formatProgressLabel(state), 'Ventanitas abiertas 2 / 24');

  state = openDay(state, 30);
  assert.deepEqual(state, [1, 4]);

  const all = openAllDays();
  assert.equal(all.length, 24);
  assert.equal(formatProgressLabel(all), 'Ventanitas abiertas 24 / 24');

  const cleared = resetDays();
  assert.deepEqual(cleared, []);
  assert.equal(formatProgressLabel(cleared), 'Ventanitas abiertas 0 / 24');
});

test('saveOpenedDays and loadOpenedDays persist via Storage interface', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  const saved = saveOpenedDays([24, 3, 3, 12], mockStorage);
  assert.deepEqual(saved, [3, 12, 24]);
  assert.ok(map.has(STORAGE_KEY));
  assert.deepEqual(loadOpenedDays(mockStorage), [3, 12, 24]);
});
