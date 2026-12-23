import { applyPatches, produceWithPatches, type Draft } from 'immer';
import type { CampaignClock, DayChange } from '../campaign-clock';
import type { CharacterState } from '../calc/sheet';
import { dayNumber, formatClock } from '../clock';
import { characterRegistry, type Registry } from '../registry';
import { SECONDS_PER_DAY } from '../rules2014';
import type { LiveState, LogEvent } from '../schema';
import {
  appendEvent,
  assertValid,
  EVENT_LIMIT,
  runCommand,
  type CharacterData,
  type Command,
} from './runner';
import {
  breakConcentrationIfIncapacitated,
  featureName,
  passToDay,
  shiftTimers,
  withNotes,
} from './shared';

/**
 * The owner's app follows the shared campaign day (M61, D303, D304). These commands are not in
 * the command index: players and DM edits cannot call them. `live.clock.synced` holds the id of
 * the last campaign change this character followed.
 */

type Live = Draft<LiveState>;
type Dm = NonNullable<LogEvent['dm']>;

/** The log event id of a campaign day change on a character. */
export const dayEventId = (changeId: string) => `day:${changeId}`;

const CLOCK_GROUP = 'clock:';
/** The group that stamps every log event of one campaign day change. */
export const clockGroupId = (changeId: string) => `${CLOCK_GROUP}${changeId}`;
/** These are undone for the whole campaign, never by an undo request for one character. */
export const isCampaignDayEvent = (event: LogEvent) =>
  event.dm?.groupId.startsWith(CLOCK_GROUP) ?? false;

interface FollowPayload {
  day: number;
  changeId: string;
}

const followDay: Command<FollowPayload> = {
  name: 'campaignDay',
  apply: ({ live }, { day, changeId }, ctx) => {
    const before = formatClock(live.clock.seconds);
    const notes = passToDay(live, day, ctx);
    live.clock.synced = changeId;
    return withNotes(`${before} → Day ${day} (campaign day)`, notes);
  },
};

/** Moves the calendar, not time: everything keeps the time it has left (D303). */
function moveCalendar(live: Live, day: number) {
  const delta = (day - dayNumber(live.clock.seconds)) * SECONDS_PER_DAY;
  if (delta === 0) return;
  live.clock.seconds += delta;
  shiftTimers(live, delta);
  // Dates before Day 1 cannot be stored; such a rest is long past, and such a cost is due.
  const move = (seconds: number) => Math.max(0, seconds + delta);
  if (live.lastLongRestEnd !== undefined) live.lastLongRestEnd = move(live.lastLongRestEnd);
  if (live.storedSpellItem?.restEnd !== undefined)
    live.storedSpellItem.restEnd = move(live.storedSpellItem.restEnd);
  for (const cost of live.upkeep ?? []) cost.dueAt = move(cost.dueAt);
}

const alignDay: Command<FollowPayload & { note?: string }> = {
  name: 'alignCampaignDay',
  apply: ({ live }, { day, changeId, note }) => {
    const before = formatClock(live.clock.seconds);
    moveCalendar(live, day);
    live.clock.synced = changeId;
    const text =
      before === `Day ${day}`
        ? `Now follows the campaign day (Day ${day})`
        : `${before} → Day ${day} to match the campaign; no time passed`;
    return withNotes(text, [note]);
  },
};

type Json = unknown;
type JsonObject = Record<string, Json>;
const isObject = (value: Json): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const hasIds = (value: Json): value is (JsonObject & { id: string })[] =>
  Array.isArray(value) && value.every((row) => isObject(row) && typeof row.id === 'string');

function same(a: Json, b: Json): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((row, index) => same(row, b[index]));
  if (!isObject(a) || !isObject(b)) return false;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((key) => same(a[key], b[key]));
}

interface MergeRules {
  /** What a stored game time becomes when it was set after the day change. */
  time: (key: string, value: number) => number;
  /** Something the day change took away and the player has since changed. */
  conflict: (path: string[], before: Json) => void;
}

const TIMES = new Set(['endsAt', 'lastLongRestEnd', 'restEnd', 'dueAt']);

/**
 * Three-way merge for undoing a day change: `before` and `after` are the character around the
 * day change, `current` is now. What the player has not touched since goes back to `before`;
 * what they changed stays, with game times moved to the earlier day.
 */
function merge(before: Json, after: Json, current: Json, path: string[], rules: MergeRules): Json {
  if (same(current, after)) return before;
  // The player removed it after the day change: it stays removed.
  if (current === undefined) return undefined;
  const key = path.at(-1) ?? '';
  if (typeof current === 'number' && TIMES.has(key)) return rules.time(key, current);
  const list = (value: Json) => (value === undefined ? [] : value);
  if (hasIds(current) && hasIds(list(before)) && hasIds(list(after))) {
    const rows = (value: Json) =>
      new Map((list(value) as { id: string }[]).map((row) => [row.id, row]));
    const [old, changed, now] = [rows(before), rows(after), rows(current)];
    const ids = new Set([...old.keys(), ...now.keys()]);
    return [...ids].flatMap((id) => {
      const row = merge(old.get(id), changed.get(id), now.get(id), [...path, id], rules);
      return row === undefined ? [] : [row];
    });
  }
  if (isObject(current)) {
    // Ended by the day change, then started again by the player: two different things.
    if (isObject(before) && after === undefined && !same(before, current)) {
      rules.conflict(path, before);
      return merge(undefined, undefined, current, path, rules);
    }
    const [old, changed] = [before, after].map((value) => (isObject(value) ? value : {}));
    const merged: JsonObject = {};
    for (const name of new Set([...Object.keys(old!), ...Object.keys(current)])) {
      const value = merge(old![name], changed![name], current[name], [...path, name], rules);
      if (value !== undefined) merged[name] = value;
    }
    return merged;
  }
  if (!same(before, after) && !same(before, current)) rules.conflict(path, before);
  return current;
}

/** Writes only what differs, so the log stores small patches. */
function assign(draft: JsonObject, target: JsonObject) {
  for (const key of new Set([...Object.keys(draft), ...Object.keys(target)])) {
    const [now, next] = [draft[key], target[key]];
    if (same(now, next)) continue;
    if (next === undefined) delete draft[key];
    else if (isObject(now) && isObject(next)) assign(now, next);
    else draft[key] = next;
  }
}

/** Names what an undo left as the player had it. */
function conflictName(path: string[], before: Json, state: CharacterState, registry: Registry) {
  const [root, area, id = ''] = path;
  if (root === 'build') return area === 'overrides' ? 'corrections' : area!;
  const name = isObject(before) && typeof before.name === 'string' ? before.name : undefined;
  switch (area) {
    case 'effects':
      return name ?? 'an effect';
    case 'concentration': {
      const spellId = isObject(before) ? before.spellId : undefined;
      return typeof spellId === 'string'
        ? `concentration on ${featureName({ registry }, spellId)}`
        : 'concentration';
    }
    case 'items': {
      const item = state.build.items.find((row) => row.instanceId === id);
      return item ? featureName({ registry }, item.itemId) : 'an item';
    }
    case 'companions':
      return state.build.companions?.find((row) => row.id === id)?.name ?? 'a companion';
    case 'featureUsesSpent':
    case 'featSpellsUsed':
      return featureName({ registry }, id.split('|')[0]!);
    default:
      return (area ?? '').replace(/([A-Z])/g, ' $1').toLowerCase();
  }
}

export interface DayUndo {
  next: CharacterState;
  event: LogEvent;
  events: LogEvent[];
}

/**
 * Takes one campaign day change back on a character (D304). Returns undefined when the log can
 * no longer rebuild the character around that change.
 */
function undoDayChange(
  state: CharacterState,
  events: readonly LogEvent[],
  change: DayChange,
  registry: Registry,
  { eventId, realTime, dm }: { eventId: string; realTime: string; dm: Dm },
): DayUndo | undefined {
  const index = events.findLastIndex((event) => event.id === dayEventId(change.targetId!));
  const target = events[index];
  if (!target || target.undoneBy) return undefined;
  const now: CharacterData = { build: state.build, live: state.live };
  const conflicts: string[] = [];
  const scoped = characterRegistry(registry, state.build);
  try {
    let after = now;
    for (const event of events.slice(index + 1).toReversed())
      after = applyPatches(after, event.inversePatches);
    const before = applyPatches(after, target.inversePatches);

    const delta = before.live.clock.seconds - after.live.clock.seconds;
    const lastSecond = dayNumber(before.live.clock.seconds) * SECONDS_PER_DAY - 1;
    const seconds = Math.min(
      lastSecond,
      Math.max(before.live.clock.seconds, now.live.clock.seconds + delta),
    );
    const lostConcentration =
      before.live.concentration && !after.live.concentration && now.live.concentration;
    const merged = merge(before, after, now, [], {
      time: (key, value) => {
        // A payment made after a real day change keeps its calendar date.
        if (key === 'dueAt' && target.command === followDay.name) return value;
        if (key === 'lastLongRestEnd' || key === 'restEnd')
          return Math.max(0, Math.min(seconds, value + delta));
        return Math.max(0, value + delta);
      },
      conflict: (path, value) => {
        if (path[1] !== 'clock') conflicts.push(conflictName(path, value, state, scoped));
      },
    }) as CharacterData;

    const [next, patches, inversePatches] = produceWithPatches(now, (draft) => {
      assign(draft as unknown as JsonObject, merged as unknown as JsonObject);
      draft.live.clock = { seconds, synced: change.id };
      if (lostConcentration) {
        // The old spell cannot come back beside a new one, so neither do its effects.
        const kept = new Set(now.live.effects.map((effect) => effect.id));
        draft.live.effects = draft.live.effects.filter(
          (effect) => !effect.concentration || kept.has(effect.id),
        );
      }
      const broken = breakConcentrationIfIncapacitated(draft.live, scoped);
      if (broken) conflicts.push(broken);
    });
    assertValid('undoCampaignDay', next);
    const kept = [...new Set(conflicts)];
    const event: LogEvent = {
      id: eventId,
      characterId: state.live.characterId,
      realTime,
      gameSeconds: state.live.clock.seconds,
      command: 'undoCampaignDay',
      text: withNotes(`Undo: ${formatClock(now.live.clock.seconds)} → ${formatClock(seconds)}`, [
        kept.length > 0 ? `not restored, changed since: ${kept.join(', ')}` : undefined,
      ]),
      patches,
      inversePatches,
      dm,
    };
    const marked = events.map((entry) =>
      entry === target ? { ...entry, undoneBy: eventId } : entry,
    );
    return { next: { ...state, ...next }, event, events: appendEvent(marked, event) };
  } catch {
    // The stored history does not fit this character any more; the caller moves the day only.
    return undefined;
  }
}

export interface FollowResult {
  next: CharacterState;
  events: LogEvent[];
  /** The log events added, oldest first. */
  added: LogEvent[];
}

export const NOT_RESTORED = 'ended effects and charges could not be restored';

/**
 * Brings one character up to date with the campaign day. Returns undefined when it already is.
 * The result depends only on the arguments, so two devices of one player agree.
 */
export function followCampaignClock(
  state: CharacterState,
  events: readonly LogEvent[],
  clock: Pick<CampaignClock, 'day' | 'changes'>,
  nameOf: (userId: string) => string,
  registry: Registry,
): FollowResult | undefined {
  let current = state;
  let log: LogEvent[] = [...events];
  const added: LogEvent[] = [];
  const stamp = (change: DayChange) => ({
    realTime: new Date(change.createdAt).toISOString(),
    dm: {
      byId: change.authorId,
      by: nameOf(change.authorId),
      groupId: clockGroupId(change.id),
    },
  });
  const run = <P>(command: Command<P>, payload: P, change: DayChange, eventId: string) => {
    const { realTime, dm } = stamp(change);
    const result = runCommand(command, current, payload, registry, {
      eventId,
      realTime,
      force: true,
    });
    if (result.result !== 'ok') return;
    const event = { ...result.event, dm };
    current = result.next;
    log = appendEvent(log, event);
    added.push(event);
  };
  const today = () => dayNumber(current.live.clock.seconds);
  const align = (day: number, change: DayChange, note?: string) => {
    const base = `align:${change.id}`;
    const used = log.filter((event) => event.id.startsWith(base)).length;
    const eventId = used === 0 ? base : `${base}:${used + 1}`;
    run(alignDay, { day, changeId: change.id, ...(note ? { note } : {}) }, change, eventId);
  };

  const cursor = clock.changes.findIndex((change) => change.id === state.live.clock.synced);
  const following = cursor >= 0 && clock.changes[cursor]!.day !== undefined;
  const later = clock.changes.slice(cursor + 1);
  // A change and its undo that both arrived while this player was away cancel out.
  const ids = new Set(later.map((change) => change.id));
  const cancelled = new Set(
    later.flatMap((change) =>
      change.targetId && ids.has(change.targetId) ? [change.id, change.targetId] : [],
    ),
  );
  const pending = later.filter((change) => !cancelled.has(change.id));

  if (following && today() === clock.changes[cursor]!.day) {
    for (const change of pending) {
      if (change.kind === 'set') {
        run(followDay, { day: change.day!, changeId: change.id }, change, dayEventId(change.id));
      } else if (change.kind === 'undo') {
        const eventId = dayEventId(change.id);
        const undone = undoDayChange(current, log, change, registry, { eventId, ...stamp(change) });
        if (undone) {
          current = undone.next;
          log = undone.events;
          added.push(undone.event);
        } else if (change.day !== undefined) {
          const trimmed = log.length >= EVENT_LIMIT;
          align(change.day, change, trimmed ? NOT_RESTORED : undefined);
        }
      }
    }
  } else if (pending.length === 1 && pending[0]!.kind === 'start') {
    // The start itself can be undone back to the character's own day.
    const change = pending[0]!;
    run(alignDay, { day: change.day!, changeId: change.id }, change, dayEventId(change.id));
  }

  const last = clock.changes.at(-1);
  if (clock.day !== undefined && last) {
    const synced = clock.changes.some((change) => change.id === current.live.clock.synced);
    if (!synced || today() !== clock.day) align(clock.day, last);
  }
  return added.length > 0 ? { next: current, events: log, added } : undefined;
}
