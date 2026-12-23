import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import { createStore } from 'zustand/vanilla';
import { database, storedRecord } from '../db/database';
import {
  ClockEventSchema,
  replayClock,
  type CampaignClock,
  type ClockChange,
  type ClockEvent,
} from '../engine/campaign-clock';
import type { RemoteClockEvent, SyncProvider } from '../sync/provider';

/**
 * Shared campaign days on this device (M61): the server's events as last pulled, and this
 * device's own events still waiting to be sent. Both are kept in IndexedDB.
 */
export interface CampaignDayState {
  events: RemoteClockEvent[];
  pending: ClockEvent[];
  /** Last problem sending or pulling; empty when fine. */
  error: string;
}

const SETTING = 'campaignDays';
export const DAY_REFUSED = 'The server refused your day change. Only the DM can change the day.';

const StoredSchema = z.object({
  events: z.array(ClockEventSchema.extend({ seq: z.int() })),
  pending: z.array(ClockEventSchema),
});

export const campaignDayStore = createStore<CampaignDayState>(() => ({
  events: [],
  pending: [],
  error: '',
}));

export const useCampaignDays = (): CampaignDayState =>
  useSyncExternalStore(campaignDayStore.subscribe, campaignDayStore.getState);

async function save() {
  const { events, pending } = campaignDayStore.getState();
  await database.settings.put(storedRecord(SETTING, { events, pending }));
}

let loading: Promise<void> | undefined;

/** Read the saved events and queue, so the day shows before the first sync of a session. */
export function loadCampaignDays(): Promise<void> {
  loading ??= (async () => {
    const row = await database.settings.get(SETTING);
    const parsed = StoredSchema.safeParse(row?.data);
    if (!parsed.success) return;
    // Something queued while this was loading stays queued.
    campaignDayStore.setState((state) => ({
      events: parsed.data.events,
      pending: [...parsed.data.pending, ...state.pending],
    }));
  })();
  return loading;
}

/** Queue one event as this account. It shows at once and is sent on the next sync. */
export async function queueClockChange(
  campaignId: string,
  authorId: string,
  change: ClockChange,
): Promise<ClockEvent> {
  await loadCampaignDays();
  const event = ClockEventSchema.parse({
    id: crypto.randomUUID(),
    campaignId,
    authorId,
    createdAt: new Date().toISOString(),
    change,
  });
  campaignDayStore.setState((state) => ({ pending: [...state.pending, event], error: '' }));
  await save();
  return event;
}

/**
 * Send waiting events in order, then pull every campaign's events in server order. Returns
 * them, or undefined when the server could not be read.
 */
export async function syncCampaignDays(
  provider: Pick<SyncProvider, 'sendClockEvents' | 'pullClockEvents'>,
  accountId: string,
): Promise<RemoteClockEvent[] | undefined> {
  await loadCampaignDays();
  let pulled: RemoteClockEvent[] | undefined;
  try {
    const sending = campaignDayStore.getState().pending.filter((e) => e.authorId === accountId);
    const refused = sending.length > 0 ? await provider.sendClockEvents(sending) : [];
    const events = await provider.pullClockEvents();
    const done = new Set([...sending, ...events].map((event) => event.id));
    campaignDayStore.setState((state) => ({
      events,
      pending: state.pending.filter((event) => !done.has(event.id)),
      error: refused.length > 0 ? DAY_REFUSED : '',
    }));
    pulled = events;
  } catch (cause) {
    campaignDayStore.setState({ error: cause instanceof Error ? cause.message : String(cause) });
  }
  await save();
  return pulled;
}

/** One campaign's day as this device shows it: the server's events, then its waiting ones. */
export function campaignClock(
  state: Pick<CampaignDayState, 'events' | 'pending'>,
  campaignId: string,
): CampaignClock {
  return replayClock(
    [...state.events, ...state.pending].filter((event) => event.campaignId === campaignId),
  );
}
