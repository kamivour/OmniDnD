import { beforeEach, describe, expect, it, vi } from 'vitest';
import { seedFile } from '../data/seed';
import { MemoryCloud, MemoryProvider } from '../sync/memory-provider';
import { sharedPayload } from '../sync/party';

const saved = new Map<string, unknown>();
vi.mock('../db/database', () => ({
  database: {
    settings: {
      get: (id: string) => Promise.resolve(saved.has(id) ? { id, data: saved.get(id) } : undefined),
      put: (row: { id: string; data: unknown }) => {
        saved.set(row.id, structuredClone(row.data));
        return Promise.resolve();
      },
    },
  },
  storedRecord: (id: string, data: unknown) => ({ id, schemaVersion: 1, data }),
}));

const { campaignAssets, loadPartyAssets, partyAssetsStore, queueAssetChange, syncPartyAssets } =
  await import('./party-assets');

const CAMPAIGN = seedFile.build.campaignId;
const NOW = '2026-12-22T12:00:00.000Z';

async function account(cloud: MemoryCloud, email: string) {
  const provider = new MemoryProvider(cloud);
  await provider.signUp(email, 'password1');
  return { provider, id: (await provider.currentAccount())!.id };
}

async function table() {
  const cloud = new MemoryCloud();
  const dm = await account(cloud, 'dm@example.com');
  await dm.provider.shareCampaign({
    id: CAMPAIGN,
    role: 'dm',
    changedAt: NOW,
    schemaVersion: 1,
    payload: sharedPayload(seedFile.campaign),
  });
  const ana = await account(cloud, 'ana@example.com');
  await ana.provider.joinCampaign(await dm.provider.createInvite(CAMPAIGN));
  const outsider = await account(cloud, 'eve@example.com');
  return { cloud, dm, ana, outsider, dmIds: new Set([dm.id]) };
}

beforeEach(() => {
  saved.clear();
  partyAssetsStore.setState({ events: [], pending: [], error: '' });
});

describe('party asset sync', () => {
  it('keeps both hits when the DM and an offline player damage the boat at once', async () => {
    const { dm, ana, dmIds } = await table();
    await dm.provider.sendAssetEvents([
      {
        id: 'boat',
        campaignId: CAMPAIGN,
        authorId: dm.id,
        createdAt: NOW,
        change: {
          kind: 'addVehicle',
          vehicleId: 'boat',
          name: 'Keelboat',
          ac: 15,
          maxHp: 100,
          threshold: 10,
        },
      },
    ]);
    await syncPartyAssets(ana.provider, ana.id);

    // Ana goes offline and logs a hit; the DM logs another meanwhile.
    await queueAssetChange(CAMPAIGN, ana.id, {
      kind: 'damageVehicle',
      vehicleId: 'boat',
      amount: 14,
    });
    expect(
      campaignAssets(partyAssetsStore.getState(), CAMPAIGN, dmIds).assets.vehicles[0]!.hp,
    ).toBe(86);
    await dm.provider.sendAssetEvents([
      {
        id: 'dm-hit',
        campaignId: CAMPAIGN,
        authorId: dm.id,
        createdAt: NOW,
        change: { kind: 'damageVehicle', vehicleId: 'boat', amount: 20 },
      },
    ]);

    // The queue survives a reload, then goes out on the next sync.
    partyAssetsStore.setState({ events: [], pending: [], error: '' });
    await loadPartyAssets();
    expect(partyAssetsStore.getState().pending).toHaveLength(1);
    await syncPartyAssets(ana.provider, ana.id);
    expect(partyAssetsStore.getState()).toMatchObject({ pending: [], error: '' });

    const view = campaignAssets(partyAssetsStore.getState(), CAMPAIGN, dmIds);
    expect(view.assets.vehicles[0]!.hp).toBe(66);
    expect(view.history.map((entry) => entry.text)).toEqual([
      'Added Keelboat (AC 15, HP 100, threshold 10)',
      'Keelboat: took 20 damage (HP 100 → 80)',
      'Keelboat: took 14 damage (HP 80 → 66)',
    ]);

    // The DM's app replays the same events to the same state.
    expect((await dm.provider.pullAssetEvents()).map((e) => e.id)).toEqual(
      partyAssetsStore.getState().events.map((e) => e.id),
    );
  });

  it('sends a change only once after a lost reply, and keeps the queue on failure', async () => {
    const { ana, outsider, cloud } = await table();
    const event = await queueAssetChange(CAMPAIGN, ana.id, {
      kind: 'treasury',
      direction: 'in',
      unit: 'gp',
      amount: 5,
      characterId: 'c',
      characterName: 'Ana',
    });
    await ana.provider.sendAssetEvents([event]);
    await syncPartyAssets(ana.provider, ana.id);
    expect(cloud.assetEvents).toHaveLength(1);
    expect(partyAssetsStore.getState().pending).toEqual([]);

    await queueAssetChange(CAMPAIGN, outsider.id, { kind: 'lock', locked: true });
    await syncPartyAssets(outsider.provider, outsider.id);
    expect(partyAssetsStore.getState().pending).toHaveLength(1);
    expect(partyAssetsStore.getState().error).toMatch(/row-level security/);
  });
});
