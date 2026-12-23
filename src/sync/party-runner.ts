import { z } from 'zod';
import { database, parseStoredRecord, storedRecord } from '../db/database';
import { SyncRecordSchema } from '../db/sync-metadata';
import { characterStore } from '../state/character-store';
import { partyStore } from '../state/party-store';
import { loadPartyAssets, syncPartyAssets } from '../state/party-assets';
import { loadCampaignDays, syncCampaignDays } from '../state/campaign-day';
import { applyDmRebase, dmEditStore, loadDmEdits, withDmBases } from '../state/dm-edits';
import { flushPersistence } from '../state/persistence';
import { SCHEMA_VERSION } from '../engine/schema';
import { planParty } from './party';
import { applyCampaignDays } from './day-apply';
import { applyDmEdits, applyDmUndos } from './dm-apply';
import type { RemoteMember, SyncProvider } from './provider';

const SETTING = 'partySync';

const StateSchema = z.object({
  synced: z.record(z.string(), z.string()),
  members: z.array(
    z.object({
      campaignId: z.string(),
      userId: z.string(),
      role: z.enum(['dm', 'co_dm', 'player']),
      name: z.string(),
      avatar: z.string().optional(),
    }),
  ),
});

async function readState(): Promise<z.infer<typeof StateSchema>> {
  const row = await database.settings.get(SETTING);
  const parsed = StateSchema.safeParse(row?.data);
  return parsed.success ? parsed.data : { synced: {}, members: [] };
}

/** Load the saved member list, so names show before the first sync of a session. */
export async function hydrateParty() {
  partyStore.setState({ members: (await readState()).members });
  await loadPartyAssets();
  await loadCampaignDays();
}

export interface PartyReport {
  uploaded: number;
  downloaded: number;
}

/**
 * Sync the party: upload own characters in shared campaigns, download the other members'
 * characters as read-only copies, and follow the campaign record. Runs after the account sync.
 */
export async function runPartySync(provider: SyncProvider): Promise<PartyReport> {
  const account = await provider.currentAccount();
  if (!account) throw new Error('Sign in to sync.');
  await flushPersistence();
  const snapshot = await provider.pullParty();
  const requests = await provider.listJoinRequests();
  const saved = await readState();
  await loadDmEdits();
  const before = characterStore.getState();
  const deleted = new Set(
    (await database.sync.toArray())
      .map((row) => parseStoredRecord(row, SyncRecordSchema, 'sync record').data)
      .filter((record) => record.kind === 'character' && record.deleted)
      .map((record) => record.entityId),
  );
  const now = new Date().toISOString();
  const plan = planParty({
    me: account.id,
    campaigns: before.campaigns,
    // The DM's unsent previews (M57) are planned as their synced copies.
    characters: withDmBases(before.characters, dmEditStore.getState().sessions),
    deletedCharacterIds: deleted,
    snapshot,
    synced: saved.synced,
    now,
  });

  for (const campaign of plan.pushCampaigns)
    await provider.pushSharedCampaign({
      id: campaign.id,
      changedAt: now,
      schemaVersion: SCHEMA_VERSION,
      payload: campaign.payload,
    });
  for (const entity of plan.pushEntities) await provider.pushPartyEntity(entity);
  const characters = await applyDmRebase(plan.characters, plan.campaigns, before.characters);

  const after = characterStore.getState();
  const editedMeanwhile =
    after.campaigns !== before.campaigns || after.characters !== before.characters;
  const differs = (next: object, old: object) => {
    const keys = Object.keys(next);
    return (
      keys.length !== Object.keys(old).length ||
      keys.some(
        (key) => (next as Record<string, unknown>)[key] !== (old as Record<string, unknown>)[key],
      )
    );
  };
  const changes =
    differs(plan.campaigns, before.campaigns) || differs(characters, before.characters);
  // Edits during the sync win; the next run plans the downloads again.
  if (changes && editedMeanwhile) return { uploaded: 0, downloaded: 0 };
  if (changes) {
    characterStore.setState({ campaigns: plan.campaigns, characters });
    await flushPersistence();
  }
  const members: RemoteMember[] = plan.members;
  await database.settings.put(storedRecord(SETTING, { synced: plan.synced, members }));
  // DM changes (M57): the owner's app applies waiting ones; everyone keeps the history.
  let { dmEdits, dmUndos } = partyStore.getState();
  let error = '';
  const nameOf = (userId: string) =>
    members.find((member) => member.userId === userId)?.name || 'The DM';
  try {
    dmEdits = await applyDmEdits(provider, account.id, await provider.pullDmEdits(), nameOf);
    dmUndos = await applyDmUndos(
      provider,
      account.id,
      await provider.pullDmUndos(),
      dmEdits,
      nameOf,
    );
  } catch (cause) {
    error = cause instanceof Error ? cause.message : String(cause);
  }
  // Party assets (M60): send this device's waiting changes, then replay everyone's.
  await syncPartyAssets(provider, account.id);
  // Campaign day (M61): own characters follow only what the server has accepted.
  const days = await syncCampaignDays(provider, account.id);
  if (days) await applyCampaignDays(days, nameOf);
  partyStore.setState({
    members,
    error,
    dmEdits,
    dmUndos,
    requests,
    owners: Object.fromEntries(snapshot.campaigns.map((c) => [c.id, c.ownerId])),
    dmCanEdit: Object.fromEntries(snapshot.campaigns.map((c) => [c.id, c.dmCanEdit ?? true])),
  });
  return {
    uploaded: plan.pushEntities.length + plan.pushCampaigns.length,
    downloaded: plan.downloaded,
  };
}
