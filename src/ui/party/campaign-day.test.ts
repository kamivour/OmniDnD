import { describe, expect, it } from 'vitest';
import { replayClock, type ClockChange } from '../../engine/campaign-clock';
import type { LogEvent } from '../../engine/schema';
import { nextDay, notRestored, type CampaignDayActions } from './campaign-day';

const clock = (...changes: ClockChange[]) =>
  replayClock(
    changes.map((change, index) => ({
      id: `e${index}`,
      campaignId: 'c',
      authorId: 'dm',
      createdAt: '2026-12-23T00:00:00.000Z',
      change,
    })),
  );
const actions = (isDm: boolean, mine?: number): CampaignDayActions => ({
  clock: clock({ kind: 'start', day: 14 }),
  isDm,
  ...(mine ? { mine: { userId: 'me', day: mine, createdAt: '' } } : {}),
  waiting: 0,
  error: '',
  nameOf: (id) => id,
  act: () => {},
});

describe('nextDay', () => {
  it('adds up nights the DM has not confirmed yet, for players only', () => {
    expect(nextDay(actions(false))).toBe(15);
    expect(nextDay(actions(false, 15))).toBe(16);
    expect(nextDay(actions(true, 15))).toBe(15);
    expect(nextDay(actions(false), 7)).toBe(21);
  });
});

describe('notRestored', () => {
  const event = (groupId: string, text: string) =>
    ({ text, dm: { byId: 'dm', by: 'DM', groupId } }) as LogEvent;
  const undone = clock(
    { kind: 'start', day: 1 },
    { kind: 'set', day: 2 },
    { kind: 'undo', eventId: 'e1' },
  );

  it('reads only the latest undo', () => {
    const lost = 'Undo: Day 2 → Day 1 · not restored, changed since: Bless';
    expect(notRestored([event('clock:e2', lost)], undone)).toBe(lost);
    expect(notRestored([event('clock:e2', 'Undo: Day 2 → Day 1')], undone)).toBeUndefined();
    expect(notRestored([event('clock:old', lost)], undone)).toBeUndefined();
    expect(
      notRestored([event('clock:e2', lost)], clock({ kind: 'start', day: 1 })),
    ).toBeUndefined();
  });
});
