import {
  TOTAL_ADVENT_DAYS,
  type AdventDay,
  type ArtistGroup,
} from './adventData';

export const STORAGE_KEY = 'calendario_adviento_rosado_abiertas_v1';
export const FAVORITES_STORAGE_KEY = 'calendario_adviento_rosado_favoritas_v1';

export type DayFilter = 'all' | 'favorites' | ArtistGroup;

export function sanitizeOpenedDays(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const unique = new Set<number>();
  for (const item of value) {
    const num = typeof item === 'number' ? item : Number(item);
    if (Number.isInteger(num) && num >= 1 && num <= TOTAL_ADVENT_DAYS) {
      unique.add(num);
    }
  }
  return Array.from(unique).sort((a, b) => a - b);
}

export function parseOpenedDays(raw: string | null): number[] {
  if (!raw) return [];
  try {
    return sanitizeOpenedDays(JSON.parse(raw));
  } catch {
    return [];
  }
}

function readStoredDays(
  key: string,
  storage?: Pick<Storage, 'getItem'>
): number[] {
  const target =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!target) return [];
  try {
    return parseOpenedDays(target.getItem(key));
  } catch {
    return [];
  }
}

function writeStoredDays(
  key: string,
  days: number[],
  storage?: Pick<Storage, 'setItem'>
): number[] {
  const clean = sanitizeOpenedDays(days);
  const target =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (target) {
    try {
      target.setItem(key, JSON.stringify(clean));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }
  return clean;
}

export function loadOpenedDays(storage?: Pick<Storage, 'getItem'>): number[] {
  return readStoredDays(STORAGE_KEY, storage);
}

export function saveOpenedDays(
  days: number[],
  storage?: Pick<Storage, 'setItem'>
): number[] {
  return writeStoredDays(STORAGE_KEY, days, storage);
}

export function loadFavoriteDays(storage?: Pick<Storage, 'getItem'>): number[] {
  return readStoredDays(FAVORITES_STORAGE_KEY, storage);
}

export function saveFavoriteDays(
  days: number[],
  storage?: Pick<Storage, 'setItem'>
): number[] {
  return writeStoredDays(FAVORITES_STORAGE_KEY, days, storage);
}

export function toggleFavoriteDay(current: number[], day: number): number[] {
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_ADVENT_DAYS) {
    return sanitizeOpenedDays(current);
  }
  const clean = sanitizeOpenedDays(current);
  if (clean.includes(day)) {
    return clean.filter((d) => d !== day);
  }
  return sanitizeOpenedDays([...clean, day]);
}

export function isDayFavorite(favorites: number[], day: number): boolean {
  return favorites.includes(day);
}

export function openDay(current: number[], day: number): number[] {
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_ADVENT_DAYS) {
    return sanitizeOpenedDays(current);
  }
  return sanitizeOpenedDays([...current, day]);
}

export function openAllDays(): number[] {
  return Array.from({ length: TOTAL_ADVENT_DAYS }, (_, i) => i + 1);
}

export function resetDays(): number[] {
  return [];
}

export function isDayOpened(days: number[], day: number): boolean {
  return days.includes(day);
}

export function getOpenedCount(days: number[]): number {
  return sanitizeOpenedDays(days).length;
}

export function formatProgressLabel(days: number[]): string {
  return `Ventanitas abiertas ${getOpenedCount(days)} / ${TOTAL_ADVENT_DAYS}`;
}

export function getAdjacentDay(currentDay: number, delta: -1 | 1): number {
  const safe = Math.max(1, Math.min(TOTAL_ADVENT_DAYS, Math.floor(currentDay)));
  const next = safe + delta;
  if (next < 1) return TOTAL_ADVENT_DAYS;
  if (next > TOTAL_ADVENT_DAYS) return 1;
  return next;
}

export function filterAdventDays(
  days: AdventDay[],
  filter: DayFilter,
  favorites: number[]
): AdventDay[] {
  if (filter === 'all') return days;
  if (filter === 'favorites') {
    const favSet = new Set(favorites);
    return days.filter((entry) => favSet.has(entry.day));
  }
  return days.filter((entry) => entry.artistGroup === filter);
}
