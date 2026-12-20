import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADVENT_DAYS,
  formatSongLabel,
  getAdventDay,
  getSpotifySearchUrl,
  getYouTubeSearchUrl,
  TOTAL_ADVENT_DAYS,
} from './adventData';
import {
  FAVORITES_STORAGE_KEY,
  filterAdventDays,
  formatProgressLabel,
  getAdjacentDay,
  getOpenedCount,
  isDayFavorite,
  isDayOpened,
  loadFavoriteDays,
  loadOpenedDays,
  openAllDays,
  openDay,
  parseOpenedDays,
  resetDays,
  sanitizeOpenedDays,
  saveFavoriteDays,
  saveOpenedDays,
  STORAGE_KEY,
  toggleFavoriteDay,
} from './adventState';

test('ADVENT_DAYS contains all 24 unique verbatim entries with songs, quotes, and letters', () => {
  assert.equal(ADVENT_DAYS.length, TOTAL_ADVENT_DAYS);
  const seen = new Set<number>();
  for (const entry of ADVENT_DAYS) {
    assert.ok(entry.day >= 1 && entry.day <= 24);
    assert.equal(entry.dateLabel, `${entry.day} de diciembre`);
    assert.ok(entry.songTitle.trim().length > 0);
    assert.ok(entry.songArtist.trim().length > 0);
    assert.ok(entry.quote.trim().length > 15);
    assert.ok(entry.letter.trim().length > 40);
    seen.add(entry.day);
  }
  assert.equal(seen.size, 24);

  // Spot check verbatim details including Day 3 Julieta vs Day 20 Juliet & Day 11 collab
  assert.equal(formatSongLabel(getAdventDay(1)), 'Still With You – Jungkook (BTS)');
  assert.equal(formatSongLabel(getAdventDay(3)), 'Julieta – Latin Mafia');
  assert.equal(formatSongLabel(getAdventDay(11)), 'Patadas de ahogado – Latin Mafia & HUMBE');
  assert.equal(formatSongLabel(getAdventDay(20)), 'Juliet – Latin Mafia');
  assert.equal(formatSongLabel(getAdventDay(24)), 'Siento que merezco más – Latin Mafia');
});

test('artist groups partition all 24 days cleanly', () => {
  assert.equal(filterAdventDays(ADVENT_DAYS, 'BTS', []).length, 9);
  assert.equal(filterAdventDays(ADVENT_DAYS, 'Chase Atlantic', []).length, 7);
  assert.equal(filterAdventDays(ADVENT_DAYS, 'Latin Mafia', []).length, 8);
  assert.equal(filterAdventDays(ADVENT_DAYS, 'all', []).length, 24);
});

test('getSpotifySearchUrl and getYouTubeSearchUrl encode queries properly', () => {
  const day11 = getAdventDay(11);
  const spotify = getSpotifySearchUrl(day11);
  const youtube = getYouTubeSearchUrl(day11);
  assert.ok(spotify.startsWith('https://open.spotify.com/search/'));
  assert.ok(spotify.includes('Patadas%20de%20ahogado'));
  assert.ok(spotify.includes('HUMBE'));
  assert.ok(youtube.startsWith('https://www.youtube.com/results?search_query='));
  assert.ok(youtube.includes('Latin%20Mafia'));
});

test('getAdventDay clamps out-of-range inputs safely', () => {
  assert.equal(getAdventDay(0).day, 1);
  assert.equal(getAdventDay(-5).day, 1);
  assert.equal(getAdventDay(12).day, 12);
  assert.equal(getAdventDay(99).day, 24);
});

test('getAdjacentDay wraps smoothly between Day 1 and Day 24', () => {
  assert.equal(getAdjacentDay(1, -1), 24);
  assert.equal(getAdjacentDay(1, 1), 2);
  assert.equal(getAdjacentDay(24, 1), 1);
  assert.equal(getAdjacentDay(24, -1), 23);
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

test('favorites toggle, filter, and persist independently via Storage interface', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  let favs: number[] = [];
  favs = toggleFavoriteDay(favs, 12);
  favs = toggleFavoriteDay(favs, 3);
  assert.deepEqual(favs, [3, 12]);
  assert.equal(isDayFavorite(favs, 3), true);
  assert.equal(isDayFavorite(favs, 4), false);

  const favEntries = filterAdventDays(ADVENT_DAYS, 'favorites', favs);
  assert.deepEqual(favEntries.map((e) => e.day), [3, 12]);

  favs = toggleFavoriteDay(favs, 3);
  assert.deepEqual(favs, [12]);

  saveOpenedDays([24, 3, 3, 12], mockStorage);
  saveFavoriteDays(favs, mockStorage);
  assert.ok(map.has(STORAGE_KEY));
  assert.ok(map.has(FAVORITES_STORAGE_KEY));
  assert.deepEqual(loadOpenedDays(mockStorage), [3, 12, 24]);
  assert.deepEqual(loadFavoriteDays(mockStorage), [12]);
});
