import { TOTAL_ADVENT_DAYS } from './adventData';

export const STORAGE_KEY = 'calendario_adviento_rosado_abiertas_v1';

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

export function loadOpenedDays(storage?: Pick<Storage, 'getItem'>): number[] {
  const target =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!target) return [];
  try {
    return parseOpenedDays(target.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveOpenedDays(
  days: number[],
  storage?: Pick<Storage, 'setItem'>
): number[] {
  const clean = sanitizeOpenedDays(days);
  const target =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (target) {
    try {
      target.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }
  return clean;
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
