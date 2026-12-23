import { z } from 'zod';
import { MAX_DAY } from './clock';

/**
 * The shared campaign day (M61, D303). Every change is an append-only event; each app replays
 * the events in server order. The server decides who may add which event, so replay trusts the
 * authors and only drops events that no longer fit, such as a day that has already passed.
 */

const Id = z.string().min(1).max(80);
const Day = z.int().min(1).max(MAX_DAY);

export const ClockChangeSchema = z.discriminatedUnion('kind', [
  /** The DM picks the common start day. Characters move there without time passing. */
  z.strictObject({ kind: z.literal('start'), day: Day }),
  z.strictObject({ kind: z.literal('set'), day: Day }),
  /** Takes back the latest start or set, never an older one. */
  z.strictObject({ kind: z.literal('undo'), eventId: Id }),
  /** A player says which day it is; it replaces that player's earlier suggestion. */
  z.strictObject({ kind: z.literal('propose'), day: Day }),
  z.strictObject({ kind: z.literal('cancel') }),
  z.strictObject({ kind: z.literal('reject'), day: Day }),
]);
export type ClockChange = z.infer<typeof ClockChangeSchema>;

export const ClockEventSchema = z.strictObject({
  id: Id,
  campaignId: Id,
  authorId: Id,
  createdAt: z.string().min(1),
  change: ClockChangeSchema,
});
export type ClockEvent = z.infer<typeof ClockEventSchema>;

/** A start, set or undo that took effect. Owners' apps apply these to their characters. */
export interface DayChange {
  id: string;
  kind: 'start' | 'set' | 'undo';
  /** The campaign day after this change; absent when a start was undone. */
  day?: number;
  /** The campaign day before it; absent for a start. */
  from?: number;
  /** For an undo: the change it took back. */
  targetId?: string;
  authorId: string;
  createdAt: string;
}

export interface DaySuggestion {
  userId: string;
  day: number;
  createdAt: string;
}

export interface CampaignClock {
  /** Absent until the DM picks a start day. */
  day?: number;
  changes: DayChange[];
  /** At most one per player, oldest first. */
  suggestions: DaySuggestion[];
  /** Suggestions the DM turned down, until that player suggests again or the day changes. */
  rejected: DaySuggestion[];
  /** The change that Undo takes back. */
  last?: DayChange;
}

export function replayClock(events: readonly ClockEvent[]): CampaignClock {
  const changes: DayChange[] = [];
  const stack: DayChange[] = [];
  const seen = new Set<string>();
  let day: number | undefined;
  let suggestions: DaySuggestion[] = [];
  let rejected: DaySuggestion[] = [];

  for (const { id, authorId, createdAt, change } of events) {
    if (seen.has(id)) continue;
    seen.add(id);
    switch (change.kind) {
      case 'start':
      case 'set': {
        const fits = change.kind === 'start' ? day === undefined : day !== undefined;
        if (!fits || (day !== undefined && change.day <= day)) break;
        const entry: DayChange = { id, kind: change.kind, day: change.day, authorId, createdAt };
        if (day !== undefined) entry.from = day;
        day = change.day;
        changes.push(entry);
        stack.push(entry);
        suggestions = suggestions.filter((row) => row.day > change.day);
        rejected = [];
        break;
      }
      case 'undo': {
        const target = stack.at(-1);
        if (!target || target.id !== change.eventId) break;
        stack.pop();
        const entry: DayChange = { id, kind: 'undo', targetId: target.id, authorId, createdAt };
        if (day !== undefined) entry.from = day;
        if (target.from !== undefined) entry.day = target.from;
        day = target.from;
        changes.push(entry);
        rejected = [];
        if (day === undefined) suggestions = [];
        break;
      }
      case 'propose':
        if (day === undefined || change.day <= day) break;
        suggestions = suggestions.filter((row) => row.userId !== authorId);
        rejected = rejected.filter((row) => row.userId !== authorId);
        suggestions.push({ userId: authorId, day: change.day, createdAt });
        break;
      case 'cancel':
        suggestions = suggestions.filter((row) => row.userId !== authorId);
        rejected = rejected.filter((row) => row.userId !== authorId);
        break;
      case 'reject':
        rejected.push(...suggestions.filter((row) => row.day === change.day));
        suggestions = suggestions.filter((row) => row.day !== change.day);
        break;
    }
  }

  const clock: CampaignClock = { changes, suggestions, rejected };
  if (day !== undefined) clock.day = day;
  const last = stack.at(-1);
  if (last) clock.last = last;
  return clock;
}

/** Suggestions grouped by day, lowest day first: "Day 15: An, Chi · Day 16: Bình". */
export function suggestionGroups(
  suggestions: readonly DaySuggestion[],
): { day: number; userIds: string[] }[] {
  const groups = new Map<number, string[]>();
  for (const { day, userId } of suggestions) groups.set(day, [...(groups.get(day) ?? []), userId]);
  return [...groups].sort(([a], [b]) => a - b).map(([day, userIds]) => ({ day, userIds }));
}
