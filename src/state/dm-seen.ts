import { useEffect, useSyncExternalStore } from 'react';
import { createStore } from 'zustand/vanilla';
import { z } from 'zod';
import { database, parseStoredRecord, storedRecord } from '../db/database';

/** DM changes the player has marked Seen, per character, on this device (M57 T6). */
const SETTING = 'dmSeen';
const SeenSchema = z.record(z.string(), z.array(z.string()));
/** Matches the event limit: older events are gone from the log anyway. */
const KEEP = 500;

export const dmSeenStore = createStore<{ seen: Record<string, string[]> }>(() => ({ seen: {} }));

let loading: Promise<void> | undefined;

function loadSeen() {
  loading ??= (async () => {
    try {
      const row = await database.settings.get(SETTING);
      if (row)
        dmSeenStore.setState({ seen: parseStoredRecord(row, SeenSchema, 'seen DM changes').data });
    } catch {
      // Unreadable marks only bring the notice back.
    }
  })();
  return loading;
}

export function useDmSeen(characterId: string): ReadonlySet<string> {
  useEffect(() => {
    void loadSeen();
  }, []);
  const seen = useSyncExternalStore(dmSeenStore.subscribe, () => dmSeenStore.getState().seen);
  return new Set(seen[characterId] ?? []);
}

export async function markDmSeen(characterId: string, ids: readonly string[]): Promise<void> {
  await loadSeen();
  const { seen } = dmSeenStore.getState();
  const next = {
    ...seen,
    [characterId]: [...new Set([...(seen[characterId] ?? []), ...ids])].slice(-KEEP),
  };
  dmSeenStore.setState({ seen: next });
  await database.settings.put(storedRecord(SETTING, next));
}
