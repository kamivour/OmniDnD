import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import { createStore } from 'zustand/vanilla';
import { database, storedRecord } from '../db/database';
import {
  AssetEventSchema,
  replayAssets,
  type AssetChange,
  type AssetEvent,
  type AssetHistoryEntry,
  type PartyAssets,
} from '../engine/party-assets';
import type { RemoteAssetEvent, RemoteMember, SyncProvider } from '../sync/provider';

/**
 * Party assets on this device (M60): the server's events as last pulled, and this device's
 * changes still waiting to be sent. Both are kept in IndexedDB, so the assets show offline
 * and a change made offline is sent on the next sync.
 */
export interface PartyAssetsState {
  events: RemoteAssetEvent[];
  pending: AssetEvent[];
  /** Last problem sending or pulling; empty when fine. */
  error: string;
}

const SETTING = 'partyAssets';

const StoredSchema = z.object({
  events: z.array(AssetEventSchema.extend({ seq: z.int() })),
  pending: z.array(AssetEventSchema),
});

export const partyAssetsStore = createStore<PartyAssetsState>(() => ({
  events: [],
  pending: [],
  error: '',
}));

export const usePartyAssets = (): PartyAssetsState =>
  useSyncExternalStore(partyAssetsStore.subscribe, partyAssetsStore.getState);

async function save() {
  const { events, pending } = partyAssetsStore.getState();
  await database.settings.put(storedRecord(SETTING, { events, pending }));
}

/** Read the saved events and queue, so assets show before the first sync of a session. */
export async function loadPartyAssets() {
  const row = await database.settings.get(SETTING);
  const parsed = StoredSchema.safeParse(row?.data);
  if (parsed.success)
    partyAssetsStore.setState({ events: parsed.data.events, pending: parsed.data.pending });
}

/** Queue one change as this account. It shows at once and is sent on the next sync. */
export async function queueAssetChange(
  campaignId: string,
  authorId: string,
  change: AssetChange,
): Promise<AssetEvent> {
  const event = AssetEventSchema.parse({
    id: crypto.randomUUID(),
    campaignId,
    authorId,
    createdAt: new Date().toISOString(),
    change,
  });
  partyAssetsStore.setState((state) => ({ pending: [...state.pending, event] }));
  await save();
  return event;
}

/** Send waiting changes in order, then pull every campaign's events in server order. */
export async function syncPartyAssets(provider: SyncProvider, accountId: string): Promise<void> {
  try {
    const sending = partyAssetsStore.getState().pending.filter((e) => e.authorId === accountId);
    if (sending.length > 0) await provider.sendAssetEvents(sending);
    const events = await provider.pullAssetEvents();
    const done = new Set([...sending, ...events].map((event) => event.id));
    // One update: a sent change moves from the queue to the server list without a gap, so
    // open dialogs on its vehicle or loot stay open.
    partyAssetsStore.setState((state) => ({
      events,
      pending: state.pending.filter((event) => !done.has(event.id)),
      error: '',
    }));
  } catch (cause) {
    partyAssetsStore.setState({ error: cause instanceof Error ? cause.message : String(cause) });
  }
  await save();
}

/** DM and co-DM account ids of one campaign. */
export function campaignDmIds(members: readonly RemoteMember[], campaignId: string): Set<string> {
  return new Set(
    members
      .filter((m) => m.campaignId === campaignId && (m.role === 'dm' || m.role === 'co_dm'))
      .map((m) => m.userId),
  );
}

export interface CampaignAssets {
  assets: PartyAssets;
  history: AssetHistoryEntry[];
  /** All events in replay order, for previews. */
  events: AssetEvent[];
  /** Ids of this device's changes not yet on the server. */
  pendingIds: Set<string>;
}

/** One campaign's assets: the server's events, then this device's waiting ones. */
export function campaignAssets(
  state: Pick<PartyAssetsState, 'events' | 'pending'>,
  campaignId: string,
  dmIds: ReadonlySet<string>,
): CampaignAssets {
  const pending = state.pending.filter((event) => event.campaignId === campaignId);
  const events = [...state.events.filter((event) => event.campaignId === campaignId), ...pending];
  return {
    ...replayAssets(events, { dmIds }),
    events,
    pendingIds: new Set(pending.map((event) => event.id)),
  };
}

let loading: Promise<void> | undefined;

/** Load the saved assets once per session, before the first sync reaches the screen. */
export function ensurePartyAssetsLoaded(): Promise<void> {
  loading ??= loadPartyAssets();
  return loading;
}
