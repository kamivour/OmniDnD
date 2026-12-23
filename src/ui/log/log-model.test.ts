import { describe, expect, it } from 'vitest';
import { startCombat, startTurn, useEconomy } from '../../engine/commands';
import { freshState, Session, withLive } from '../../engine/commands/test-utils';
import { canUndoCommand, characterLogEntries, patchChanges } from './log-model';

describe('saved command log', () => {
  it('displays newest first while preserving history order and override/undone facts', () => {
    const session = new Session();
    session.run(startCombat, null);
    session.run(startTurn, null);
    session.run(useEconomy, { kind: 'reaction' });
    session.run(useEconomy, { kind: 'reaction' }, true);
    session.undo();
    const before = structuredClone(session.events);
    const entries = characterLogEntries(session.events);
    expect(entries.map((entry) => entry.id)).toEqual(before.map((event) => event.id).reverse());
    expect(entries[0]?.text).toBe('Undo: Reaction used');
    expect(entries[1]).toMatchObject({ text: 'Reaction used', override: true, undone: true });
    expect(entries[2]).toMatchObject({ text: 'Reaction used', override: false, undone: false });
    expect(session.events).toEqual(before);
  });

  it('uses the saved day before each command', () => {
    const session = new Session(withLive(freshState, { clock: { seconds: 86399 } }));
    session.nextDay();
    session.nextDay();
    expect(characterLogEntries(session.events).map((entry) => entry.time)).toEqual([
      'Day 2',
      'Day 1',
    ]);
  });

  it('disables Undo only when no ordinary command remains, even while undo records remain visible', () => {
    const session = new Session();
    expect(characterLogEntries(session.events)).toEqual([]);
    expect(canUndoCommand(session.events)).toBe(false);
    session.run(startCombat, null);
    session.run(startTurn, null);
    session.undo();
    expect(canUndoCommand(session.events)).toBe(true);
    session.undo();
    expect(session.events).toHaveLength(4);
    expect(canUndoCommand(session.events)).toBe(false);
    session.run(startCombat, null);
    expect(canUndoCommand(session.events)).toBe(true);
  });
});

describe('DM changes in the log', () => {
  it('leaves out raw clock values but keeps the other changes of a new day', () => {
    const event = {
      patches: [
        { op: 'replace', path: ['live', 'clock', 'seconds'], value: 172800 },
        { op: 'replace', path: ['live', 'hp'], value: 8 },
      ],
      inversePatches: [
        { op: 'replace', path: ['live', 'clock', 'seconds'], value: 86400 },
        { op: 'replace', path: ['live', 'hp'], value: 5 },
      ],
    } as unknown as Parameters<typeof patchChanges>[0];
    expect(patchChanges(event)).toEqual(['HP: 5 → 8']);
  });

  it('lists only DM changes with who, note and before → after values', async () => {
    const { runDmEdit } = await import('../../engine/commands/dm-edits');
    const { registry } = await import('../../data/registry');
    const { dmLogEntries } = await import('./log-model');
    const state = withLive(freshState, { hp: 5 });
    const result = runDmEdit(
      state,
      {
        id: 'e1',
        command: 'heal',
        payload: { amount: 3 },
        force: false,
        realTime: '2026-12-21T10:00:00.000Z',
        dm: { byId: 'dm', by: 'Dana', groupId: 'g', note: 'Potion' },
      },
      registry,
    );
    if (result.result !== 'ok') throw new Error('heal failed');
    const own = { ...result.event, id: 'own', dm: undefined };
    const [entry, ...rest] = dmLogEntries([own, result.event]);
    expect(rest).toEqual([]);
    expect(entry).toMatchObject({ id: 'e1', by: 'Dana', note: 'Potion', changes: ['HP: 5 → 8'] });
  });
});
