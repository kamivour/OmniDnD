import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import {
  commandNamed,
  DM_JOURNAL_BLOCKED,
  JOURNAL_COMMANDS,
  runDmEdit,
  UNKNOWN_CHANGE,
} from './dm-edits';
import { DM_CHANGE_LAST, undo, VIEW_ONLY } from './runner';
import { freshState, withLive } from './test-utils';

const realTime = '2026-12-21T10:00:00.000Z';
const dm = { byId: 'dm-user', by: 'Dana', groupId: 'g1', note: 'Potion' };

describe('DM changes', () => {
  it('finds commands by name and keeps journal commands out', () => {
    expect(commandNamed('heal')?.name).toBe('heal');
    expect(commandNamed('applyDamage')?.name).toBe('applyDamage');
    for (const name of ['addWish', 'updateJournalNarrative', 'addQuest', 'addSessionNote'])
      expect(JOURNAL_COMMANDS.has(name)).toBe(true);
    expect(JOURNAL_COMMANDS.has('heal')).toBe(false);
  });

  it('runs on the owner side by name, tags the event and uses the change id', () => {
    const state = withLive(freshState, { hp: 5 });
    const result = runDmEdit(
      state,
      { id: 'edit-1', command: 'heal', payload: { amount: 3 }, force: false, realTime, dm },
      registry,
    );
    expect(result.result).toBe('ok');
    if (result.result !== 'ok') return;
    expect(result.next.live.hp).toBe(8);
    expect(result.event.id).toBe('edit-1');
    expect(result.event.dm).toEqual(dm);
    // Normal Undo stops at a DM change (M57 T6).
    expect(undo(result.next, [result.event], { eventId: 'u', realTime })).toEqual({
      result: 'blocked',
      reasons: [DM_CHANGE_LAST],
    });
  });

  it('previews on a party copy only when asked', () => {
    const state = withLive(freshState, { hp: 5 });
    const copy = {
      ...state,
      build: { ...state.build, partyOwner: { userId: 'ana', name: 'Ana' } },
    };
    const edit = { id: 'edit-2', command: 'heal', payload: { amount: 2 }, force: false, realTime };
    expect(runDmEdit(copy, edit, registry)).toEqual({ result: 'blocked', reasons: [VIEW_ONLY] });
    const preview = runDmEdit(copy, edit, registry, { preview: true });
    expect(preview.result === 'ok' && preview.next.live.hp).toBe(7);
  });

  it('reports journal, unknown, invalid and unforced warning changes as blocked with a reason', () => {
    const state = freshState;
    const run = (command: string, payload: unknown, force = false) =>
      runDmEdit(state, { id: 'x', command, payload, force, realTime }, registry);
    expect(run('addWish', { text: 'Sword' })).toEqual({
      result: 'blocked',
      reasons: [DM_JOURNAL_BLOCKED],
    });
    expect(run('summonDragon', {})).toEqual({ result: 'blocked', reasons: [UNKNOWN_CHANGE] });
    expect(run('heal', { amount: 'lots' }).result).toBe('blocked');
  });
});
