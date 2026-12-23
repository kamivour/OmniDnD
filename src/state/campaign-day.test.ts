import { beforeEach, describe, expect, it, vi } from 'vitest';
import { seedFile } from '../data/seed';
import type { ClockChange } from '../engine/campaign-clock';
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

const { campaignClock, campaignDayStore, DAY_REFUSED, queueClockChange, syncCampaignDays } =
  await import('./campaign-day');

const CAMPAIGN = seedFile.build.campaignId;
const NOW = '2026-12-23T12:00:00.000Z';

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
  const send = (id: string, change: ClockChange) =>
    dm.provider.sendClockEvents([
      { id, campaignId: CAMPAIGN, authorId: dm.id, createdAt: NOW, change },
    ]);
  return { cloud, dm, ana, send };
}

const view = () => campaignClock(campaignDayStore.getState(), CAMPAIGN);

beforeEach(() => {
  saved.clear();
  campaignDayStore.setState({ events: [], pending: [], error: '' });
});

describe('campaign day sync', () => {
  it('shows a suggestion at once and sends it once', async () => {
    const { cloud, ana, send } = await table();
    await send('start', { kind: 'start', day: 14 });
    await syncCampaignDays(ana.provider, ana.id);
    const event = await queueClockChange(CAMPAIGN, ana.id, { kind: 'propose', day: 15 });
    expect(view().suggestions).toMatchObject([{ userId: ana.id, day: 15 }]);

    // The reply was lost, so the same suggestion goes out again.
    await ana.provider.sendClockEvents([event]);
    await syncCampaignDays(ana.provider, ana.id);
    expect(cloud.clockEvents).toHaveLength(2);
    expect(campaignDayStore.getState()).toMatchObject({ pending: [], error: '' });
  });

  it('drops a day change the server refuses and still sends the rest', async () => {
    const { ana, send } = await table();
    await send('start', { kind: 'start', day: 14 });
    await queueClockChange(CAMPAIGN, ana.id, { kind: 'set', day: 20 });
    await queueClockChange(CAMPAIGN, ana.id, { kind: 'propose', day: 16 });
    await syncCampaignDays(ana.provider, ana.id);
    expect(campaignDayStore.getState()).toMatchObject({ pending: [], error: DAY_REFUSED });
    expect(view()).toMatchObject({ day: 14, suggestions: [{ day: 16 }] });
  });

  it('keeps the queue when the server cannot be reached', async () => {
    const { ana } = await table();
    await queueClockChange(CAMPAIGN, ana.id, { kind: 'cancel' });
    const offline = {
      sendClockEvents: () => Promise.reject(new Error('Offline')),
      pullClockEvents: () => Promise.reject(new Error('Offline')),
    };
    expect(await syncCampaignDays(offline, ana.id)).toBeUndefined();
    expect(campaignDayStore.getState()).toMatchObject({ error: 'Offline' });
    expect(campaignDayStore.getState().pending).toHaveLength(1);
    expect(saved.get('campaignDays')).toMatchObject({ pending: [{ change: { kind: 'cancel' } }] });
  });
});
