import { describe, expect, it } from 'vitest';
import { seedFile } from '../data/seed';
import { registry } from '../data/registry';
import { sourceAllows } from '../engine/calc/campaign-rules';
import { runManagement } from '../engine/commands/management';
import { updateCampaign } from '../engine/commands/campaigns';
import { serializeWorkspace } from '../db/database';
import { workspaceContents } from '../db/sync-metadata';
import type { Campaign } from '../engine/schema';
import { createCharacterStore, type CharacterRecord } from '../state/character-store';
import { MemoryCloud, MemoryProvider } from './memory-provider';
import { planParty, sharedPayload } from './party';

const FOOL = seedFile.build.id;
const CAMPAIGN = seedFile.build.campaignId;
const NOW = '2026-11-09T12:00:00.000Z';

/** One device with its own workspace, talking to the shared cloud. */
async function device(cloud: MemoryCloud, email: string, name: string) {
  const provider = new MemoryProvider(cloud);
  await provider.signUp(email, 'password1');
  await provider.setDisplayName(name);
  const account = (await provider.currentAccount())!;
  const store = createCharacterStore([seedFile]).getState();
  const state = {
    campaigns: { ...store.campaigns } as Record<string, Campaign>,
    characters: { ...store.characters } as Record<string, CharacterRecord>,
    synced: {} as Record<string, string>,
    deleted: new Set<string>(),
  };
  const sync = async () => {
    const plan = planParty({
      me: account.id,
      campaigns: state.campaigns,
      characters: state.characters,
      deletedCharacterIds: state.deleted,
      snapshot: await provider.pullParty(),
      synced: state.synced,
      now: NOW,
    });
    for (const c of plan.pushCampaigns)
      await provider.pushSharedCampaign({
        id: c.id,
        changedAt: NOW,
        schemaVersion: 1,
        payload: c.payload,
      });
    for (const e of plan.pushEntities) await provider.pushPartyEntity(e);
    state.campaigns = plan.campaigns;
    state.characters = plan.characters;
    state.synced = plan.synced;
    return plan;
  };
  const share = async (role: 'dm' | 'player') => {
    const campaign = state.campaigns[CAMPAIGN]!;
    await provider.shareCampaign({
      id: CAMPAIGN,
      role,
      changedAt: NOW,
      schemaVersion: 1,
      payload: sharedPayload(campaign),
    });
  };
  return { provider, account, state, sync, share };
}

async function party() {
  const cloud = new MemoryCloud();
  const dm = await device(cloud, 'dm@example.com', 'Dana');
  await dm.share('dm');
  // The DM's copy of the starter character is a DM character; strip it so only the player has one.
  delete dm.state.characters[FOOL];
  const ana = await device(cloud, 'ana@example.com', 'Ana');
  delete ana.state.campaigns[CAMPAIGN];
  await ana.provider.joinCampaign(await dm.provider.createInvite(CAMPAIGN));
  return { cloud, dm, ana };
}

describe('party sync', () => {
  it('preserves Artificer source options on both devices when the DM changes Point Buy to Rolled', async () => {
    const { dm, ana } = await party();
    await dm.sync();
    dm.state.campaigns[CAMPAIGN] = {
      ...dm.state.campaigns[CAMPAIGN]!,
      sources: ['PHB', 'TCE'],
      sourceParts: { TCE: ['options', 'spells'] },
      abilityMethod: 'point-buy',
    };
    await dm.sync();
    await ana.sync();
    const original = dm.state.campaigns[CAMPAIGN]!;
    const result = runManagement(
      updateCampaign,
      dm.state,
      {
        campaignId: CAMPAIGN,
        changes: {
          name: original.name,
          leveling: original.leveling,
          hpMethod: original.hpMethod,
          hpLevelFloor: original.hpLevelFloor,
          abilityMethod: 'rolled',
          sources: original.sources,
          sourceParts: original.sourceParts,
        },
      },
      registry,
      { eventId: 'rolled', realTime: NOW },
    );
    if (result.result !== 'ok') throw new Error(result.reasons.join());
    dm.state.campaigns = result.next.campaigns;
    dm.state.characters = result.next.characters;
    await dm.sync();
    await ana.sync();
    await dm.sync();
    await ana.sync();
    for (const device of [dm, ana]) {
      const campaign = device.state.campaigns[CAMPAIGN]!;
      expect(campaign.abilityMethod).toBe('rolled');
      expect(campaign.sourceParts?.TCE).toEqual(['options', 'spells']);
      expect(sourceAllows(campaign, registry.get('class', 'class.artificer'))).toBe(true);
    }
  });
  it('joining a matching private campaign ID preserves its characters without publishing them', async () => {
    const { ana } = await party();
    ana.state.campaigns[CAMPAIGN] = structuredClone(seedFile.campaign);
    ana.state.characters[FOOL] = structuredClone(
      createCharacterStore([seedFile]).getState().characters[FOOL]!,
    );
    const before = structuredClone(ana.state.characters[FOOL]!);
    const result = await ana.sync();
    expect(result.pushEntities).toEqual([]);
    expect(ana.state.campaigns[CAMPAIGN]?.shared).toBe(true);
    expect(ana.state.characters[FOOL]?.build.campaignId).not.toBe(CAMPAIGN);
    const privateId = ana.state.characters[FOOL]!.build.campaignId;
    expect(ana.state.campaigns[privateId]?.shared).not.toBe(true);
    expect(ana.state.characters[FOOL]).toEqual({
      ...before,
      build: { ...before.build, campaignId: privateId },
    });
  });

  it('matching character IDs keep a separate stable view-only cache without overwriting your character', async () => {
    const { dm, ana } = await party();
    ana.state.characters[FOOL] = structuredClone(
      createCharacterStore([seedFile]).getState().characters[FOOL]!,
    );
    await ana.sync();
    dm.state.characters[FOOL] = structuredClone(
      createCharacterStore([seedFile]).getState().characters[FOOL]!,
    );
    const original = structuredClone(dm.state.characters[FOOL]);
    await dm.sync();
    expect(dm.state.characters[FOOL]).toEqual(original);
    const copy = Object.values(dm.state.characters).find(
      (r) => r.build.partyOwner?.userId === ana.account.id,
    )!;
    expect(copy).toBeDefined();
    expect(copy.build.id).not.toBe(FOOL);
    expect(copy.live.characterId).toBe(copy.build.id);
    await dm.sync();
    expect(dm.state.characters[copy.build.id]).toEqual(copy);
  });
  it('shares public character state and story without private notes or history patches', async () => {
    const { dm, ana } = await party();
    const own = structuredClone(createCharacterStore([seedFile]).getState().characters[FOOL]!);
    own.build.journal.notes = 'Private journal secret';
    own.events = [
      {
        id: 'private-edit',
        characterId: FOOL,
        realTime: NOW,
        gameSeconds: 0,
        command: 'editJournal',
        text: 'Edited journal',
        patches: [],
        inversePatches: [
          { op: 'replace', path: ['build', 'journal', 'notes'], value: 'Old private secret' },
        ],
      },
    ];
    ana.state.characters[FOOL] = own;
    const upload = await ana.sync();
    expect(JSON.stringify(upload.pushEntities)).not.toContain('Private journal secret');
    expect(JSON.stringify(upload.pushEntities)).not.toContain('Old private secret');
    expect(upload.pushEntities[0]?.payload).toMatchObject({ events: [] });
    // Story and traits are shared (D285); notes stay private.
    const shared = {
      personality: own.build.journal.personality,
      ideals: own.build.journal.ideals,
      bonds: own.build.journal.bonds,
      flaws: own.build.journal.flaws,
      backstory: own.build.journal.backstory,
      appearance: own.build.journal.appearance,
    };
    expect(upload.pushEntities[0]?.payload).toMatchObject({ build: { journal: shared } });
    await dm.sync();
    expect(dm.state.characters[FOOL]?.build.journal).toEqual(shared);
    expect(ana.state.characters[FOOL]?.build.journal.notes).toBe('Private journal secret');
    // An old cached mirror must be cleaned even when its public fields have not changed.
    dm.state.characters[FOOL]!.build.journal.notes = 'Legacy private note';
    dm.state.characters[FOOL]!.events = structuredClone(own.events);
    await dm.sync();
    expect(dm.state.characters[FOOL]?.build.journal).toEqual(shared);
    expect(dm.state.characters[FOOL]?.events).toEqual([]);
  });
  it('a joined player receives the campaign as shared with their role', async () => {
    const { ana } = await party();
    await ana.sync();
    expect(ana.state.campaigns[CAMPAIGN]).toMatchObject({ shared: true, role: 'player' });
  });

  it('uploads own characters and gives the others a read-only copy', async () => {
    const { dm, ana } = await party();
    const fool = ana.state.characters[FOOL] ?? dm.state.characters[FOOL];
    ana.state.characters[FOOL] =
      fool ?? createCharacterStore([seedFile]).getState().characters[FOOL]!;
    await ana.sync();
    const plan = await dm.sync();
    const copy = dm.state.characters[FOOL];
    expect(copy?.build.partyOwner).toEqual({ userId: ana.account.id, name: 'Ana' });
    expect(plan.pushEntities).toEqual([]);
    // The copy never uploads as the DM's own and never enters account sync.
    const rows = serializeWorkspace({
      ...createCharacterStore([seedFile]).getState(),
      characters: dm.state.characters,
      campaigns: dm.state.campaigns,
    });
    expect(workspaceContents(rows).has(`character:${FOOL}`)).toBe(false);
    expect(await dm.sync().then((p) => p.pushEntities)).toEqual([]);
  });

  it('keeps DM characters private', async () => {
    const { dm } = await party();
    const base = createCharacterStore([seedFile]).getState().characters[FOOL]!;
    dm.state.characters[FOOL] = { ...base, build: { ...base.build, playedBy: 'dm' } };
    const plan = await dm.sync();
    expect(plan.pushEntities).toEqual([]);
  });

  it('only the DM changes the campaign record', async () => {
    const { dm, ana } = await party();
    await ana.sync();
    await dm.sync();
    dm.state.campaigns[CAMPAIGN] = { ...dm.state.campaigns[CAMPAIGN]!, name: 'Renamed' };
    const pushed = await dm.sync();
    expect(pushed.pushCampaigns).toHaveLength(1);
    ana.state.campaigns[CAMPAIGN] = { ...ana.state.campaigns[CAMPAIGN]!, name: 'Mine' };
    const plan = await ana.sync();
    expect(plan.pushCampaigns).toEqual([]);
    expect(ana.state.campaigns[CAMPAIGN]?.name).toBe('Renamed');
  });

  it('leaving keeps a private copy and drops the others characters', async () => {
    const { dm, ana } = await party();
    ana.state.characters[FOOL] = createCharacterStore([seedFile]).getState().characters[FOOL]!;
    await ana.sync();
    await dm.sync();
    expect(dm.state.characters[FOOL]).toBeDefined();
    await dm.provider.leaveCampaign(CAMPAIGN);
    await dm.sync();
    expect(dm.state.campaigns[CAMPAIGN]?.shared).toBeUndefined();
    expect(dm.state.characters[FOOL]).toBeUndefined();
  });

  it('removing an own character deletes the party copy', async () => {
    const { dm, ana } = await party();
    ana.state.characters[FOOL] = createCharacterStore([seedFile]).getState().characters[FOOL]!;
    await ana.sync();
    delete ana.state.characters[FOOL];
    ana.state.deleted.add(FOOL);
    await ana.sync();
    await dm.sync();
    expect(dm.state.characters[FOOL]).toBeUndefined();
  });

  it('a missing character without a deletion marker does not delete the party copy', async () => {
    const { ana } = await party();
    ana.state.characters[FOOL] = createCharacterStore([seedFile]).getState().characters[FOOL]!;
    await ana.sync();
    delete ana.state.characters[FOOL];
    const plan = await ana.sync();
    expect(plan.pushEntities).toEqual([]);
  });
});

describe('party rules in the memory cloud', () => {
  it('non-members see nothing and cannot join without a valid code', async () => {
    const { cloud } = await party();
    const outsider = await device(cloud, 'out@example.com', 'Out');
    expect((await outsider.provider.pullParty()).campaigns).toEqual([]);
    await expect(outsider.provider.joinCampaign('WRONG')).rejects.toThrow();
  });

  it('a player cannot invite, remove or take the DM role', async () => {
    const { dm, ana } = await party();
    await expect(ana.provider.createInvite(CAMPAIGN)).rejects.toThrow();
    await expect(ana.provider.removeMember(CAMPAIGN, dm.account.id)).rejects.toThrow();
    await expect(ana.provider.setDm(CAMPAIGN, ana.account.id)).rejects.toThrow();
  });

  it('a co-DM keeps a player record, cannot manage the campaign, and can step down', async () => {
    const { cloud, dm, ana } = await party();
    await expect(ana.provider.appointCoDm(CAMPAIGN, ana.account.id)).rejects.toThrow(
      'Only the DM can appoint co-DMs',
    );
    await dm.provider.appointCoDm(CAMPAIGN, ana.account.id);
    expect(cloud.members.find((m) => m.userId === ana.account.id)?.role).toBe('co_dm');
    await ana.sync();
    expect(ana.state.campaigns[CAMPAIGN]?.role).toBe('player');
    ana.state.campaigns[CAMPAIGN] = { ...ana.state.campaigns[CAMPAIGN]!, name: 'Co-DM rename' };
    expect((await ana.sync()).pushCampaigns).toEqual([]);
    await expect(ana.provider.createInvite(CAMPAIGN)).rejects.toThrow();
    await expect(ana.provider.removeMember(CAMPAIGN, dm.account.id)).rejects.toThrow();
    await expect(ana.provider.setDm(CAMPAIGN, ana.account.id)).rejects.toThrow();
    await ana.provider.removeCoDm(CAMPAIGN, ana.account.id);
    expect(cloud.members.find((m) => m.userId === ana.account.id)?.role).toBe('player');
    await dm.provider.appointCoDm(CAMPAIGN, ana.account.id);
    await dm.provider.removeCoDm(CAMPAIGN, ana.account.id);
    expect(cloud.members.find((m) => m.userId === ana.account.id)?.role).toBe('player');
  });

  it('starts with DM edits on, and only the DM turns them off', async () => {
    const { dm, ana } = await party();
    const flag = async () =>
      (await ana.provider.pullParty()).campaigns.find((c) => c.id === CAMPAIGN)?.dmCanEdit;
    expect(await flag()).toBe(true);
    await expect(ana.provider.setDmCanEdit(CAMPAIGN, false)).rejects.toThrow(
      'Only the DM can change who edits characters',
    );
    await dm.provider.setDmCanEdit(CAMPAIGN, false);
    expect(await flag()).toBe(false);
  });

  it('lets the DM send changes that only the owner and DMs read, and records each result once', async () => {
    const { cloud, dm, ana } = await party();
    await ana.sync();
    expect(cloud.party.get(`${CAMPAIGN}|${FOOL}`)?.ownerId).toBe(ana.account.id);
    const group = {
      campaignId: CAMPAIGN,
      characterId: FOOL,
      groupId: 'g1',
      note: 'Potion',
      edits: [{ id: 'e1', command: 'heal', payload: { amount: 3 }, force: false, text: 'Heal 3' }],
    };
    await expect(ana.provider.sendDmEdits(group)).rejects.toThrow('Only the DM and co-DMs');
    await expect(dm.provider.sendDmEdits({ ...group, characterId: 'nobody' })).rejects.toThrow(
      'not in this campaign',
    );
    await dm.provider.sendDmEdits(group);
    expect((await ana.provider.pullDmEdits()).map((edit) => [edit.id, edit.note])).toEqual([
      ['e1', 'Potion'],
    ]);
    await expect(dm.provider.recordDmEditResult('e1', 'applied', '')).rejects.toThrow();
    expect(await ana.provider.recordDmEditResult('e1', 'applied', '')).toBe(true);
    expect(await ana.provider.recordDmEditResult('e1', 'failed', 'late')).toBe(false);
    expect((await dm.provider.pullDmEdits())[0]?.result).toEqual({ status: 'applied', reason: '' });
    await dm.provider.setDmCanEdit(CAMPAIGN, false);
    await expect(
      dm.provider.sendDmEdits({ ...group, edits: [{ ...group.edits[0]!, id: 'e2' }] }),
    ).rejects.toThrow('turned off');
  });

  it('keeps exactly one DM after a handover', async () => {
    const { cloud, dm, ana } = await party();
    await dm.provider.setDm(CAMPAIGN, ana.account.id);
    expect(cloud.members.filter((m) => m.role === 'dm').map((m) => m.userId)).toEqual([
      ana.account.id,
    ]);
  });

  it('locks a taken DM seat, and a player takes it once the DM steps down', async () => {
    const { cloud, dm, ana } = await party();
    const ben = await device(cloud, 'ben@example.com', 'Ben');
    const code = await dm.provider.createInvite(CAMPAIGN);
    expect(await ben.provider.previewInvite(code)).toMatchObject({ hasDm: true, dmName: 'Dana' });
    await expect(ben.provider.joinCampaign(code, 'dm')).rejects.toThrow('taken by Dana');
    expect(cloud.members.some((m) => m.userId === ben.account.id)).toBe(false);
    await expect(ana.provider.claimDm(CAMPAIGN)).rejects.toThrow('taken by Dana');
    await dm.provider.releaseDm(CAMPAIGN);
    await ana.provider.claimDm(CAMPAIGN);
    await expect(dm.provider.claimDm(CAMPAIGN)).rejects.toThrow('taken by Ana');
    expect(cloud.members.filter((m) => m.role === 'dm').map((m) => m.userId)).toEqual([
      ana.account.id,
    ]);
    // The next sync turns Ana's copy of the campaign into a DM campaign.
    await ana.sync();
    expect(ana.state.campaigns[CAMPAIGN]?.role).toBe('dm');
  });

  it('a new invite revokes the old one', async () => {
    const { dm, cloud } = await party();
    const first = await dm.provider.createInvite(CAMPAIGN);
    await dm.provider.createInvite(CAMPAIGN);
    const late = await device(cloud, 'late@example.com', 'Late');
    await expect(late.provider.joinCampaign(first)).rejects.toThrow();
  });

  it('only a character owner changes it', async () => {
    const { dm, ana } = await party();
    const entity = {
      campaignId: CAMPAIGN,
      entityId: 'x',
      deleted: false,
      changedAt: NOW,
      schemaVersion: 1,
      payload: {},
    };
    await ana.provider.pushPartyEntity(entity);
    await expect(dm.provider.pushPartyEntity(entity)).rejects.toThrow();
  });
});
