import { formatClock } from '../../engine/clock';
import type { LogEvent } from '../../engine/schema';
import type { LogEntry } from '../components/LogList';

/** Saved history is chronological; display newest first without changing its order. */
export function characterLogEntries(events: readonly LogEvent[]): LogEntry[] {
  return events.toReversed().map((event) => ({
    id: event.id,
    text: event.text,
    time: formatClock(event.gameSeconds),
    override: event.override === true,
    undone: event.undoneBy !== undefined,
  }));
}

export function canUndoCommand(events: readonly LogEvent[]): boolean {
  return events.some((event) => event.command !== 'undo' && !event.undoneBy);
}

const LABELS: Record<string, string> = {
  hp: 'HP',
  tempHp: 'Temporary HP',
  inspiration: 'Inspiration',
  exhaustion: 'Exhaustion',
  level: 'Level',
};

function shortValue(value: unknown): string {
  if (value === undefined) return 'none';
  if (typeof value === 'string') return value.length > 40 ? `${value.slice(0, 40)}…` : value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return 'changed';
}

/** "HP 5 → 8" lines for a DM change, read from its patches (M57 T6). */
export function patchChanges(event: LogEvent, limit = 6): string[] {
  const lines: string[] = [];
  for (const patch of event.patches) {
    const path = patch.path.filter((part) => part !== 'live' && part !== 'build');
    // The event text already names the days; the clock's raw seconds mean nothing to a player.
    if (path[0] === 'clock') continue;
    const name = path.map((part) => (typeof part === 'number' ? `#${part + 1}` : part));
    const label = LABELS[String(path.at(-1))] ?? name.join(' ');
    const key = JSON.stringify(patch.path);
    const inverse = event.inversePatches.find((other) => JSON.stringify(other.path) === key);
    const before = patch.op === 'add' ? undefined : inverse?.value;
    const after = patch.op === 'remove' ? undefined : patch.value;
    const line = `${label}: ${shortValue(before)} → ${shortValue(after)}`;
    if (!lines.includes(line)) lines.push(line);
    if (lines.length === limit) break;
  }
  return lines;
}

/** DM changes only, newest first, with who sent them, the note and changed values. */
export function dmLogEntries(events: readonly LogEvent[]): LogEntry[] {
  return events
    .filter((event) => event.dm)
    .toReversed()
    .map((event) => ({
      id: event.id,
      text: event.text,
      time: new Date(event.realTime).toLocaleString(),
      by: event.dm!.by || 'The DM',
      ...(event.dm!.note ? { note: event.dm!.note } : {}),
      changes: patchChanges(event),
      undone: event.undoneBy !== undefined,
    }));
}
