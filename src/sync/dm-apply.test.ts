import { describe, expect, it } from 'vitest';
import { seedFile } from '../data/seed';
import { DM_JOURNAL_BLOCKED } from '../engine/commands/dm-edits';
import { createCharacterStore } from '../state/character-store';
import { applyDmEdits, applyDmUndos, CHARACTER_GONE } from './dm-apply';
import { MemoryCloud, MemoryProvider } from './memory-provider';
import { sharedPayload } from './party';

const FOOL = seedFile.build.id;
const CAMPAIGN = seedFile.build.campaignId;
const NOW = '2026-12-21T12:00:00.000Z';

async function account(cloud: MemoryCloud, email: string, name: string) {
  const provider = new MemoryProvider(cloud);
  await provider.signUp(email, 'password1');
  await provider.setDisplayName(name);
  return { provider, id: (await provider.currentAccount())!.id };
}

/** A DM, and a player whose Fool sits in the shared campaign at 5 HP. */
async function table() {
  const cloud = new MemoryCloud();
  const dm = await account(cloud, 'dm@example.com', 'Dana');
  await dm.provider.shareCampaign({
    id: CAMPAIGN,
    role: 'dm',
    changedAt: NOW,
    schemaVersion: 1,
    payload: sharedPayload(seedFile.campaign),
  });
  const ana = await account(cloud, 'ana@example.com', 'Ana');
  await ana.provider.joinCampaign(await dm.provider.createInvite(CAMPAIGN));
  await ana.provider.pushPartyEntity({
    campaignId: CAMPAIGN,
    entityId: FOOL,
    deleted: false,
    changedAt: NOW,
    schemaVersion: 1,
    payload: {},
  });
  const device = () => {
    const store = createCharacterStore([seedFile]);
    const record = store.getState().characters[FOOL]!;
    store.setState({
      characters: { [FOOL]: { ...record, live: { ...record.live, hp: 5 } } },
    });
    return store;
  };
  return { dm, ana, device };
}

const edit = (id: string, command: string, payload: unknown) => ({
  id,
  command,
  payload,
  force: false,
  text: id,
});

describe('owner applies DM changes', () => {
  it('applies in server order, logs them as by the DM and reports failures with a reason', async () => {
    const { dm, ana, device } = await table();
    await dm.provider.sendDmEdits({
      campaignId: CAMPAIGN,
      characterId: FOOL,
      groupId: 'g1',
      note: 'After the fight',
      edits: [
        edit('e1', 'heal', { amount: 3 }),
        edit('e2', 'addWish', { wish: { id: 'w', text: 'Gold' } }),
        edit('e3', 'heal', { amount: 2 }),
      ],
    });
    const store = device();
    const pulled = await ana.provider.pullDmEdits();
    const result = await applyDmEdits(ana.provider, ana.id, pulled, () => 'Dana', store);
    expect(result.map((e) => [e.id, e.result])).toEqual([
      ['e1', { status: 'applied', reason: '' }],
      ['e2', { status: 'failed', reason: DM_JOURNAL_BLOCKED }],
      ['e3', { status: 'applied', reason: '' }],
    ]);
    const record = store.getState().characters[FOOL]!;
    expect(record.live.hp).toBe(10);
    expect(record.events.map((event) => [event.id, event.dm?.by, event.dm?.note])).toEqual([
      ['e1', 'Dana', 'After the fight'],
      ['e3', 'Dana', 'After the fight'],
    ]);
    expect((await dm.provider.pullDmEdits()).map((e) => e.result?.status)).toEqual([
      'applied',
      'failed',
      'applied',
    ]);
  });

  it('never applies a change twice when a second device holds the same waiting list', async () => {
    const { dm, ana, device } = await table();
    await dm.provider.sendDmEdits({
      campaignId: CAMPAIGN,
      characterId: FOOL,
      groupId: 'g1',
      note: '',
      edits: [edit('e1', 'heal', { amount: 3 })],
    });
    const stale = await ana.provider.pullDmEdits();
    const first = device();
    const second = device();
    await applyDmEdits(ana.provider, ana.id, stale, () => 'Dana', first);
    await applyDmEdits(ana.provider, ana.id, stale, () => 'Dana', second);
    expect(first.getState().characters[FOOL]!.live.hp).toBe(8);
    expect(second.getState().characters[FOOL]!.live.hp).toBe(5);
  });

  it('fails a change for a character that is no longer here', async () => {
    const { dm, ana } = await table();
    await dm.provider.sendDmEdits({
      campaignId: CAMPAIGN,
      characterId: FOOL,
      groupId: 'g1',
      note: '',
      edits: [edit('e1', 'heal', { amount: 3 })],
    });
    const empty = createCharacterStore([]);
    const [result] = await applyDmEdits(
      ana.provider,
      ana.id,
      await ana.provider.pullDmEdits(),
      () => 'Dana',
      empty,
    );
    expect(result?.result).toEqual({ status: 'failed', reason: CHARACTER_GONE });
  });
});

describe('undo requests in the memory cloud', () => {
  it('follows the server rules: owner asks with a reason, DMs decide once, ask again after a no', async () => {
    const { dm, ana, device } = await table();
    await dm.provider.sendDmEdits({
      campaignId: CAMPAIGN,
      characterId: FOOL,
      groupId: 'g1',
      note: '',
      edits: [
        edit('e1', 'heal', { amount: 3 }),
        edit('e2', 'addWish', { wish: { id: 'w', text: 'x' } }),
      ],
    });
    await applyDmEdits(
      ana.provider,
      ana.id,
      await ana.provider.pullDmEdits(),
      () => 'Dana',
      device(),
    );
    const ask = (id: string, editIds: string[], reason = 'Wrong target') =>
      ana.provider.requestDmUndo({ id, campaignId: CAMPAIGN, editIds, reason });
    await expect(
      dm.provider.requestDmUndo({ id: 'x', campaignId: CAMPAIGN, editIds: ['e1'], reason: 'r' }),
    ).rejects.toThrow("Only the character's owner");
    await expect(ask('x', ['e1'], ' ')).rejects.toThrow('Write a reason');
    await expect(ask('x', ['e2'])).rejects.toThrow('Only applied changes');
    await ask('r1', ['e1']);
    await expect(ask('r1b', ['e1'])).rejects.toThrow('already open');
    await expect(ana.provider.decideDmUndo('r1', true, '')).rejects.toThrow('Only the DM');
    await dm.provider.decideDmUndo('r1', false, 'It stands');
    await expect(dm.provider.decideDmUndo('r1', true, '')).rejects.toThrow('already decided');
    await expect(ana.provider.recordDmUndoResult('r1', 'undone', '')).rejects.toThrow();
    await ask('r2', ['e1']);
    await dm.provider.decideDmUndo('r2', true, 'Fair');
    expect(await ana.provider.recordDmUndoResult('r2', 'undone', '')).toBe(true);
    expect(await ana.provider.recordDmUndoResult('r2', 'blocked', 'x')).toBe(false);
    expect(
      (await dm.provider.pullDmUndos()).map((r) => [r.id, r.decision?.accepted, r.result?.status]),
    ).toEqual([
      ['r1', false, undefined],
      ['r2', true, 'undone'],
    ]);
  });
});

describe('owner carries out accepted undo requests', () => {
  const setup = async () => {
    const { dm, ana, device } = await table();
    await dm.provider.sendDmEdits({
      campaignId: CAMPAIGN,
      characterId: FOOL,
      groupId: 'g1',
      note: '',
      edits: [edit('e1', 'heal', { amount: 3 })],
    });
    const store = device();
    const edits = await applyDmEdits(
      ana.provider,
      ana.id,
      await ana.provider.pullDmEdits(),
      () => 'Dana',
      store,
    );
    await ana.provider.requestDmUndo({
      id: 'r1',
      campaignId: CAMPAIGN,
      editIds: ['e1'],
      reason: 'Wrong target',
    });
    await dm.provider.decideDmUndo('r1', true, 'Fair');
    return { dm, ana, store, edits };
  };

  it('reverses the change once and reports it as undone', async () => {
    const { dm, ana, store, edits } = await setup();
    const requests = await ana.provider.pullDmUndos();
    await applyDmUndos(ana.provider, ana.id, requests, edits, () => 'Dana', store);
    const record = store.getState().characters[FOOL]!;
    expect(record.live.hp).toBe(5);
    expect(record.events.at(-1)?.dm?.note).toBe('Fair');
    expect((await dm.provider.pullDmUndos())[0]?.result).toEqual({ status: 'undone', reason: '' });
    // A second device with the same stale list does nothing.
    await applyDmUndos(ana.provider, ana.id, requests, edits, () => 'Dana', store);
    expect(store.getState().characters[FOOL]!.live.hp).toBe(5);
  });

  it('reports blocked and changes nothing when the value changed since', async () => {
    const { dm, ana, store, edits } = await setup();
    const record = store.getState().characters[FOOL]!;
    const { runCommand, applyDamage } = await import('../engine/commands');
    const { registry } = await import('../data/registry');
    const damaged = runCommand(
      applyDamage,
      { campaign: store.getState().campaigns[CAMPAIGN]!, build: record.build, live: record.live },
      { amount: 1 },
      registry,
      { eventId: 'own', realTime: NOW, force: true },
    );
    if (damaged.result !== 'ok') throw new Error('damage failed');
    store.setState({
      characters: {
        [FOOL]: {
          build: damaged.next.build,
          live: damaged.next.live,
          events: [...record.events, damaged.event],
        },
      },
    });
    await applyDmUndos(
      ana.provider,
      ana.id,
      await ana.provider.pullDmUndos(),
      edits,
      () => 'Dana',
      store,
    );
    expect(store.getState().characters[FOOL]!.live.hp).toBe(7);
    expect((await dm.provider.pullDmUndos())[0]?.result).toEqual({
      status: 'blocked',
      reason: 'changed since',
    });
  });
});
