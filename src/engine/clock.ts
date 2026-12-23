import {
  DAY_START_SECONDS,
  SECONDS_PER_DAY,
  SECONDS_PER_HOUR,
  SECONDS_PER_MINUTE,
} from './rules2014';

/** The highest day a player or DM can choose. */
export const MAX_DAY = 100_000;

/** 1 for the first day of the campaign. */
export function dayNumber(seconds: number): number {
  return Math.floor(seconds / SECONDS_PER_DAY) + 1;
}

/** The stored clock at the morning of a day. */
export function dayStart(day: number): number {
  return (day - 1) * SECONDS_PER_DAY + DAY_START_SECONDS;
}

/** Game clock as the UI shows it: "Day 1". The stored seconds only order timers (D302). */
export function formatClock(seconds: number): string {
  return `Day ${dayNumber(seconds)}`;
}

/** A span of game time, largest units first: "1 h", "1 h 30 min", "6 s", "2 days". */
export function formatDuration(seconds: number): string {
  const units = [
    [SECONDS_PER_DAY, 'day'],
    [SECONDS_PER_HOUR, 'h'],
    [SECONDS_PER_MINUTE, 'min'],
    [1, 's'],
  ] as const;
  const parts: string[] = [];
  let left = seconds;
  for (const [size, unit] of units) {
    const count = Math.floor(left / size);
    left -= count * size;
    if (count === 0) continue;
    parts.push(unit === 'day' ? `${count} ${count === 1 ? 'day' : 'days'}` : `${count} ${unit}`);
  }
  return parts.length > 0 ? parts.join(' ') : '0 s';
}
