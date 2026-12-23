import { applyPatches, current, enablePatches, produceWithPatches, type Draft } from 'immer';
import { computeSheet, type CharacterState, type Sheet } from '../calc/sheet';
import { bladesongRestriction, endBladesong, hasBladesong } from '../calc/bladesong';
import { arcaneArmor, wornSuit } from '../calc/arcane-armor';
import { constitutionItems } from '../calc/item-bonuses';
import { retainCounterCorrections } from '../calc/value-overrides';
import { characterRegistry, type Registry } from '../registry';
import { isDead } from './shared';
import { endInfusionIn } from './infusions';
import {
  CharacterBuildSchema,
  LiveStateSchema,
  type CharacterBuild,
  type LiveState,
  type LogEvent,
} from '../schema';

enablePatches();

/** Assisted: validate and warn. Manual: track only; Block still applies (SPEC §5 Settings). */
export type Automation = 'assisted' | 'manual';

/**
 * Validation levels (SPEC §6, D10). Block: no resource left, the command does not run.
 * Warn: a rule limit the player may override with "Do anyway". Info: a reminder, never stops.
 */
export interface Check {
  level: 'block' | 'warn' | 'info';
  reason: string;
}

/** The part of a character that commands change. Patch paths start at `build` or `live`. */
export interface CharacterData {
  build: CharacterBuild;
  live: LiveState;
}

export interface CommandContext extends CharacterState {
  registry: Registry;
  sheet: Sheet;
}

/** Caller-supplied metadata is available only when a command actually applies. */
export interface CommandApplyContext extends CommandContext {
  eventId: string;
  automation: Automation;
}

export interface Command<Payload> {
  name: string;
  /** Rule checks against the state before the command runs. */
  check?: (ctx: CommandContext, payload: Payload) => Check[];
  /** Changes the draft and returns the log line, e.g. "Cast Faerie Fire (L1 slot)". */
  apply: (draft: Draft<CharacterData>, payload: Payload, ctx: CommandApplyContext) => string;
}

export interface RunOptions {
  /** Event id and real time come from the caller, so the engine stays deterministic. */
  eventId: string;
  realTime: string;
  /** The user chose "Do anyway" on the warnings. */
  force?: boolean;
  automation?: Automation;
  /** The DM previews a change on a party copy before sending it (M57). */
  dmPreview?: boolean;
}

export type RunResult =
  | { result: 'blocked' | 'warn'; reasons: string[] }
  /** `reasons` holds the Info notes. */
  | { result: 'ok'; reasons: string[]; next: CharacterState; event: LogEvent };

/** Party members' characters are read-only copies; only their owner changes them (D169). */
export const VIEW_ONLY =
  "This is another player's character. It is view only. Duplicate it to play with a copy.";

export const DM_CHANGE_LAST = 'The latest change was made by the DM';

/** Keep the last 500 events per character (DATA.md §5). */
export const EVENT_LIMIT = 500;

export function runCommand<Payload>(
  command: Command<Payload>,
  state: CharacterState,
  payload: Payload,
  registry: Registry,
  { eventId, realTime, force = false, automation = 'assisted', dmPreview = false }: RunOptions,
): RunResult {
  if (state.build.partyOwner && !dmPreview) return { result: 'blocked', reasons: [VIEW_ONLY] };
  const scoped = characterRegistry(registry, state.build);
  const ctx: CommandContext = { ...state, registry: scoped, sheet: computeSheet(state, scoped) };
  const checks = command.check?.(ctx, payload) ?? [];
  const reasons = (level: Check['level']) =>
    checks.filter((check) => check.level === level).map((check) => check.reason);

  const blocks = reasons('block');
  if (blocks.length > 0) return { result: 'blocked', reasons: blocks };
  const warnings = automation === 'assisted' ? reasons('warn') : [];
  if (warnings.length > 0 && !force) return { result: 'warn', reasons: warnings };

  let text = '';
  const oldConstitutionItems = constitutionItems(state.build, state.live, registry);
  const oldSongRestriction = hasBladesong(state.live)
    ? bladesongRestriction(state.build, state.live, scoped)
    : undefined;
  const [next, patches, inversePatches] = produceWithPatches(
    { build: state.build, live: state.live },
    (draft) => {
      text = command.apply(draft, payload, { ...ctx, eventId, automation });
      if (isDead(draft.live)) {
        for (const entry of draft.live.infusions ?? []) {
          if (!entry.companionId) continue;
          text += ` · ${endInfusionIn(draft, entry).join(' · ')}`;
        }
      }
      // Losing a CON item lowers max HP; current HP follows, and never rises by itself.
      if (constitutionItems(draft.build, draft.live, registry) !== oldConstitutionItems) {
        const { build, live } = current(draft);
        const maxHp = computeSheet({ ...state, build, live }, registry).maxHp.value;
        if (live.hp > maxHp) {
          draft.live.hp = maxHp;
          text += ` · HP ${live.hp} → ${maxHp} (max HP changed)`;
        }
      }
      if (draft.live.arcaneArmor) {
        const suit = wornSuit(draft.build, draft.live, scoped);
        if (isDead(draft.live) || (suit && suit.instanceId !== draft.live.arcaneArmor.instanceId)) {
          delete draft.live.arcaneArmor;
          text += ' · Arcane Armor ended';
        }
      }
      if (draft.live.defensiveFieldArmorId) {
        const armor = arcaneArmor(draft.build, draft.live, scoped);
        if (draft.live.tempHp === 0 || armor?.instanceId !== draft.live.defensiveFieldArmorId) {
          if (draft.live.tempHp > 0) text += ' · Defensive Field temporary HP ended';
          draft.live.tempHp = 0;
          delete draft.live.defensiveFieldArmorId;
        }
      }
      if (hasBladesong(draft.live)) {
        const restriction =
          oldSongRestriction ?? bladesongRestriction(draft.build, draft.live, scoped);
        if (restriction) {
          const ended = endBladesong(draft.live, restriction);
          if (ended) text += ` · ${ended}`;
        }
      }
      const retained = retainCounterCorrections(
        draft.build,
        draft.live,
        state.live,
        ctx.sheet.features,
      );
      if (retained.length !== draft.build.overrides.length) draft.build.overrides = retained;
    },
  );
  assertValid(command.name, next);

  const event: LogEvent = {
    id: eventId,
    characterId: state.live.characterId,
    realTime,
    gameSeconds: state.live.clock.seconds,
    command: command.name,
    text,
    patches,
    inversePatches,
  };
  if (warnings.length > 0) event.override = true;
  return {
    result: 'ok',
    reasons: automation === 'assisted' ? reasons('info') : [],
    next: { ...state, ...next },
    event,
  };
}

export type UndoResult =
  | { result: 'blocked'; reasons: string[] }
  /** `events` has the undone event marked and the undo event appended. */
  | { result: 'ok'; next: CharacterState; event: LogEvent; events: LogEvent[] };

/** Linear undo (D5): reverts the last event that is not an undo and not yet undone. */
export function undo(
  state: CharacterState,
  events: readonly LogEvent[],
  { eventId, realTime }: Pick<RunOptions, 'eventId' | 'realTime'>,
): UndoResult {
  if (state.build.partyOwner) return { result: 'blocked', reasons: [VIEW_ONLY] };
  const target = events.findLast((event) => event.command !== 'undo' && !event.undoneBy);
  if (!target) return { result: 'blocked', reasons: ['Nothing to undo'] };
  // DM changes are undone only through an accepted request (M57, M58).
  if (target.dm) return { result: 'blocked', reasons: [DM_CHANGE_LAST] };

  const next = applyPatches({ build: state.build, live: state.live }, target.inversePatches);
  assertValid('undo', next);
  const event: LogEvent = {
    id: eventId,
    characterId: state.live.characterId,
    realTime,
    gameSeconds: state.live.clock.seconds,
    command: 'undo',
    text: `Undo: ${target.text}`,
    patches: target.inversePatches,
    inversePatches: target.patches,
  };
  const marked = events.map((entry) =>
    entry === target ? { ...entry, undoneBy: eventId } : entry,
  );
  return { result: 'ok', next: { ...state, ...next }, event, events: appendEvent(marked, event) };
}

/** Appends an event and drops the oldest past the limit. */
export function appendEvent(
  events: readonly LogEvent[],
  event: LogEvent,
  limit = EVENT_LIMIT,
): LogEvent[] {
  return [...events, event].slice(-limit);
}

/** A command that leaves an invalid character is a bug in the command, not a user error. */
export function assertValid(name: string, { build, live }: CharacterData) {
  for (const [part, result] of [
    ['build', CharacterBuildSchema.safeParse(build)],
    ['live', LiveStateSchema.safeParse(live)],
  ] as const) {
    if (!result.success) {
      const issue = result.error.issues[0];
      throw new Error(
        `${name} left an invalid ${part} at ${issue?.path.join('.')}: ${issue?.message}`,
      );
    }
  }
}
