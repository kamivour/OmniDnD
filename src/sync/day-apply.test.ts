import { describe, expect, it } from 'vitest';
import { seedFile } from '../data/seed';
import type { ClockChange, ClockEvent } from '../engine/campaign-clock';
import { dayNumber } from '../engine/clock';
import { createCharacterStore } from '../state/character-store';
import { applyCampaignDays } from './day-apply';

const FOOL = seedFile.build.id;

const event = (id: string, change: ClockChange, campaignId = seedFile.build.campaignId) =>
  ({
    id,
    campaignId,
    authorId: 'dm',
    createdAt: '2026-12-23T12:00:00.000Z',
    change,
  }) satisfies ClockEvent;

const EVENTS = [
  event('a', { kind: 'start', day: 14 }),
  event('b', { kind: 'set', day: 16 }),
  event('other', { kind: 'start', day: 90 }, 'another-campaign'),
];

const nameOf = () => 'Dana';
const day = (store: ReturnType<typeof createCharacterStore>) =>
  dayNumber(store.getState().characters[FOOL]!.live.clock.seconds);

describe('owner follows the campaign day', () => {
  it('catches up on every missed change once, logged as by the DM', async () => {
    const store = createCharacterStore([seedFile]);
    await applyCampaignDays(EVENTS.slice(0, 1), nameOf, store);
    expect(day(store)).toBe(14);
    await applyCampaignDays([...EVENTS, event('c', { kind: 'set', day: 17 })], nameOf, store);
    expect(day(store)).toBe(17);
    const { events } = store.getState().characters[FOOL]!;
    expect(events.slice(-2).map((row) => [row.id, row.dm?.by])).toEqual([
      ['day:b', 'Dana'],
      ['day:c', 'Dana'],
    ]);
    expect(
      store
        .getState()
        .activityOrder?.slice(-2)
        .map((row) => row.eventId),
    ).toEqual(['day:b', 'day:c']);

    const before = store.getState();
    await applyCampaignDays([...EVENTS, event('c', { kind: 'set', day: 17 })], nameOf, store);
    expect(store.getState()).toBe(before);
  });

  it('moves a character that was never aligned straight to the current day', async () => {
    const store = createCharacterStore([seedFile]);
    await applyCampaignDays(EVENTS, nameOf, store);
    expect(day(store)).toBe(16);
    expect(store.getState().characters[FOOL]!.events.at(-1)!.id).toBe('align:b');
  });

  it('goes back when the DM undoes the change', async () => {
    const store = createCharacterStore([seedFile]);
    await applyCampaignDays(EVENTS, nameOf, store);
    await applyCampaignDays([...EVENTS, event('c', { kind: 'undo', eventId: 'b' })], nameOf, store);
    expect(day(store)).toBe(14);
  });

  it("leaves other players' copies alone", async () => {
    const store = createCharacterStore([seedFile]);
    const record = store.getState().characters[FOOL]!;
    store.setState({
      characters: {
        [FOOL]: {
          ...record,
          build: { ...record.build, partyOwner: { userId: 'ana', name: 'Ana' } },
        },
      },
    });
    const before = store.getState();
    await applyCampaignDays(EVENTS, nameOf, store);
    expect(store.getState()).toBe(before);
  });
});
