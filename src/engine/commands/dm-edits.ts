import type { CharacterState } from '../calc/sheet';
import type { Registry } from '../registry';
import type { LogEvent } from '../schema';
import * as everything from './index';
import * as journal from './journal';
import { runCommand, type Command, type RunResult } from './runner';

/**
 * DM changes (M57, D288) travel as a command name and payload, so the owner's app runs them
 * through the same engine checks as any other change.
 */

const isCommand = (value: unknown): value is Command<unknown> =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as { name?: unknown }).name === 'string' &&
  typeof (value as { apply?: unknown }).apply === 'function';

const COMMANDS: ReadonlyMap<string, Command<unknown>> = new Map(
  Object.values(everything)
    .filter(isCommand)
    .map((command) => [command.name, command]),
);

/** Backstory, Wishlist and Journal stay the player's own (D288). */
export const JOURNAL_COMMANDS: ReadonlySet<string> = new Set(
  Object.values(journal)
    .filter(isCommand)
    .map((command) => command.name),
);

export const DM_JOURNAL_BLOCKED = 'The DM cannot change Backstory, Wishlist or Journal.';
export const UNKNOWN_CHANGE =
  'This app does not know this change. Update the app, then sync again.';

export function commandNamed(name: string): Command<unknown> | undefined {
  return COMMANDS.get(name);
}

export interface DmEditRun {
  /** The change id; it becomes the log event id. */
  id: string;
  command: string;
  payload: unknown;
  /** The DM chose "Do anyway". */
  force: boolean;
  realTime: string;
  /** Who sent it; set on the owner's side so the log shows "by <DM name>". */
  dm?: LogEvent['dm'];
}

/**
 * Runs one DM change. `preview` runs it on the DM's local copy of a party character; without
 * it the owner applies it to the real character. Warnings the DM did not override, rule
 * blocks, unknown commands and journal commands all come back as `blocked` with a reason.
 */
export function runDmEdit(
  state: CharacterState,
  edit: DmEditRun,
  registry: Registry,
  { preview = false }: { preview?: boolean } = {},
): RunResult {
  if (JOURNAL_COMMANDS.has(edit.command))
    return { result: 'blocked', reasons: [DM_JOURNAL_BLOCKED] };
  const command = COMMANDS.get(edit.command);
  if (!command) return { result: 'blocked', reasons: [UNKNOWN_CHANGE] };
  let result: RunResult;
  try {
    result = runCommand(command, state, edit.payload, registry, {
      eventId: edit.id,
      realTime: edit.realTime,
      force: edit.force,
      dmPreview: preview,
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { result: 'blocked', reasons: [`This change could not be applied: ${detail}`] };
  }
  if (result.result === 'warn') return { result: 'blocked', reasons: result.reasons };
  if (result.result === 'ok' && edit.dm) result.event.dm = edit.dm;
  return result;
}
