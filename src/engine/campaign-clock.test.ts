import { describe, expect, it } from 'vitest';
import {
  ClockChangeSchema,
  replayClock,
  suggestionGroups,
  type ClockChange,
  type ClockEvent,
} from './campaign-clock';
import { MAX_DAY } from './clock';

const event = (id: string, authorId: string, change: ClockChange): ClockEvent => ({
  id,
  campaignId: 'camp',
  authorId,
  createdAt: '2026-12-01T10:00:00.000Z',
  change,
});
const START = event('s', 'dm', { kind: 'start', day: 14 });
const days = (rows: { userId: string; day: number }[]) => rows.map((r) => [r.userId, r.day]);

describe('campaign day replay', () => {
  it('has no day until the DM starts one, and starts only once', () => {
    expect(replayClock([]).day).toBeUndefined();
    const early = replayClock([
      event('p', 'an', { kind: 'propose', day: 3 }),
      event('x', 'dm', { kind: 'set', day: 3 }),
    ]);
    expect(early).toEqual({ changes: [], suggestions: [], rejected: [] });
    const clock = replayClock([START, event('s2', 'dm', { kind: 'start', day: 20 })]);
    expect(clock.day).toBe(14);
    expect(clock.changes).toHaveLength(1);
  });

  it('keeps one suggestion per player and groups them by day', () => {
    const clock = replayClock([
      START,
      event('a', 'an', { kind: 'propose', day: 16 }),
      event('b', 'binh', { kind: 'propose', day: 16 }),
      event('c', 'chi', { kind: 'propose', day: 15 }),
      event('d', 'an', { kind: 'propose', day: 15 }),
      event('e', 'dung', { kind: 'propose', day: 14 }),
      event('f', 'dung', { kind: 'propose', day: 17 }),
      event('g', 'dung', { kind: 'cancel' }),
    ]);
    expect(suggestionGroups(clock.suggestions)).toEqual([
      { day: 15, userIds: ['chi', 'an'] },
      { day: 16, userIds: ['binh'] },
    ]);
  });

  it('a new day closes suggestions it reaches and keeps later ones', () => {
    const clock = replayClock([
      START,
      event('a', 'an', { kind: 'propose', day: 15 }),
      event('b', 'binh', { kind: 'propose', day: 16 }),
      event('c', 'dm', { kind: 'set', day: 15 }),
      // Two DMs accept the same day: the second has no effect.
      event('d', 'codm', { kind: 'set', day: 15 }),
    ]);
    expect(clock.day).toBe(15);
    expect(clock.changes.map(({ id }) => id)).toEqual(['s', 'c']);
    expect(days(clock.suggestions)).toEqual([['binh', 16]]);
  });

  it('remembers a rejection until the player suggests again or the day changes', () => {
    const rejected = [
      START,
      event('a', 'an', { kind: 'propose', day: 16 }),
      event('b', 'binh', { kind: 'propose', day: 15 }),
      event('r', 'dm', { kind: 'reject', day: 16 }),
    ];
    expect(days(replayClock(rejected).rejected)).toEqual([['an', 16]]);
    expect(days(replayClock(rejected).suggestions)).toEqual([['binh', 15]]);
    const again = [...rejected, event('c', 'an', { kind: 'propose', day: 15 })];
    expect(replayClock(again).rejected).toEqual([]);
    const moved = [...rejected, event('d', 'dm', { kind: 'set', day: 15 })];
    expect(replayClock(moved).rejected).toEqual([]);
  });

  it('undoes the latest change only, back through the start', () => {
    const events = [
      START,
      event('a', 'dm', { kind: 'set', day: 15 }),
      event('b', 'dm', { kind: 'set', day: 20 }),
      event('u0', 'dm', { kind: 'undo', eventId: 'a' }),
      event('u1', 'dm', { kind: 'undo', eventId: 'b' }),
    ];
    const once = replayClock(events);
    expect(once.day).toBe(15);
    expect(once.changes.at(-1)).toMatchObject({ id: 'u1', targetId: 'b', from: 20, day: 15 });
    expect(once.last?.id).toBe('a');
    const all = replayClock([
      ...events,
      // A double tap on Undo names the same change and does nothing more.
      event('u2', 'codm', { kind: 'undo', eventId: 'b' }),
      event('u3', 'dm', { kind: 'undo', eventId: 'a' }),
      event('u4', 'dm', { kind: 'undo', eventId: 's' }),
    ]);
    expect(all.day).toBeUndefined();
    expect(all.last).toBeUndefined();
    expect(all.changes.map(({ id }) => id)).toEqual(['s', 'a', 'b', 'u1', 'u3', 'u4']);
  });

  it('counts a repeated event once and refuses days out of range', () => {
    const set = event('a', 'dm', { kind: 'set', day: 15 });
    expect(replayClock([START, set, set]).changes).toHaveLength(2);
    for (const day of [0, 1.5, MAX_DAY + 1])
      expect(ClockChangeSchema.safeParse({ kind: 'set', day }).success).toBe(false);
  });
});
