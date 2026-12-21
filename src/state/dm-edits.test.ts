import { describe, expect, it } from 'vitest';
import { seedFile } from '../data/seed';
import type { CharacterRecord } from './character-store';
import {
  entityIdOf,
  rebaseDmSessions,
  replayDmEdits,
  withDmBases,
  type DmEditSession,
  type PendingDmEdit,
} from './dm-edits';

const campaign = seedFile.campaign;
const copy: CharacterRecord = {
  build: { ...seedFile.build, partyOwner: { userId: 'ana', name: 'Ana' } },
  live: { ...seedFile.live, hp: 5 },
  events: [],
};
const heal = (id: string, amount: number): PendingDmEdit => ({
  id,
  command: 'heal',
  payload: { amount },
  force: false,
  text: `Heal ${amount}`,
  realTime: '2026-12-21T10:00:00.000Z',
});
const session = (pending: PendingDmEdit[], base = copy): DmEditSession => ({
  characterId: copy.build.id,
  entityId: copy.build.id,
  campaignId: campaign.id,
  ownerId: 'ana',
  ownerName: 'Ana',
  base,
  pending,
  active: true,
  dropped: 0,
});

describe('Edit as DM previews', () => {
  it('maps a collision alias back to the owner character id', () => {
    expect(entityIdOf('hero', 'c', 'ana')).toBe('hero');
    expect(entityIdOf('party:c:ana:hero', 'c', 'ana')).toBe('hero');
    expect(entityIdOf('party:c:ana:hero:view:view', 'c', 'ana')).toBe('hero');
  });

  it('replays unsent changes on the synced copy and drops the ones that no longer run', () => {
    const replayed = replayDmEdits(copy, [heal('a', 2), heal('b', 0), heal('c', 1)], campaign);
    expect(replayed.record.live.hp).toBe(8);
    expect(replayed.kept.map((edit) => edit.id)).toEqual(['a', 'c']);
    expect(replayed.dropped).toBe(1);
    expect(replayed.record.events.map((event) => event.id)).toEqual(['a', 'c']);
    expect(copy.live.hp).toBe(5);
  });

  it('plans with the synced copy and keeps the preview when nothing new arrived', () => {
    const sessions = { [copy.build.id]: session([heal('a', 2)]) };
    const preview = replayDmEdits(copy, [heal('a', 2)], campaign).record;
    const planned = withDmBases({ [copy.build.id]: preview }, sessions);
    expect(planned[copy.build.id]).toBe(copy);
    const rebased = rebaseDmSessions(planned, { [campaign.id]: campaign }, sessions, {
      [copy.build.id]: preview,
    });
    expect(rebased.characters[copy.build.id]).toBe(preview);
    expect(rebased.sessions).toBe(sessions);
  });

  it('replays on a newer synced copy and ends the session when the character is gone', () => {
    const sessions = { [copy.build.id]: session([heal('a', 2)]) };
    const newer = { ...copy, live: { ...copy.live, hp: 1 } };
    const rebased = rebaseDmSessions(
      { [copy.build.id]: newer },
      { [campaign.id]: campaign },
      sessions,
      {},
    );
    expect(rebased.characters[copy.build.id]?.live.hp).toBe(3);
    expect(rebased.sessions[copy.build.id]?.base).toBe(newer);
    expect(rebaseDmSessions({}, { [campaign.id]: campaign }, sessions, {}).sessions).toEqual({});
  });
});
