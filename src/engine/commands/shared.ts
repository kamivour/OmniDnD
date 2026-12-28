import type { Draft } from 'immer';
import { computeSheet, type Sheet } from '../calc/sheet';
import type { Registry } from '../registry';
import { dayNumber, dayStart } from '../clock';
import { SIGNATURE_SPELLS } from '../calc/feat-spells';
import {
  DEATH_SAVES_NEEDED,
  INCAPACITATING_CONDITIONS,
  MAX_EXHAUSTION,
  SECONDS_PER_DAY,
  type Condition,
} from '../rules2014';
import type { ActiveEffect, Economy, LiveState, Recharge } from '../schema';
import type { CharacterData, Check, CommandContext } from './runner';

/** Helpers shared by the commands. They change a live-state draft and return log fragments. */

type Live = Draft<LiveState>;

export const freshEconomy = (): Economy => ({
  actionUsed: false,
  bonusUsed: false,
  reactionUsed: false,
  movementUsed: 0,
  objectInteractionUsed: false,
  bonusActionSpellCast: false,
  otherSpellCast: false,
});

export type EconomySlot = 'action' | 'bonus' | 'reaction' | 'object';

const USED_FLAG = {
  action: 'actionUsed',
  bonus: 'bonusUsed',
  reaction: 'reactionUsed',
  object: 'objectInteractionUsed',
} as const satisfies Record<EconomySlot, keyof Economy>;

export const ECONOMY_LABEL: Record<EconomySlot, string> = {
  action: 'Action',
  bonus: 'Bonus action',
  reaction: 'Reaction',
  object: 'Object interaction',
};

export function incapacitatedBy(conditions: readonly Condition[]): Condition | undefined {
  return conditions.find((condition) => INCAPACITATING_CONDITIONS.includes(condition));
}

/**
 * Warnings for spending part of the turn economy. Outside combat the economy is not tracked.
 * A reaction may be used on other creatures' turns; an action or bonus action may not.
 */
export function economyChecks({ live, sheet }: CommandContext, slot: EconomySlot): Check[] {
  const checks: Check[] = [];
  const cause = slot === 'object' ? undefined : incapacitatedBy(sheet.conditions);
  if (cause)
    checks.push({ level: 'warn', reason: `Incapacitated (${cause}): no actions or reactions` });
  const combat = live.combat;
  if (!combat) return checks;
  if (slot !== 'reaction' && !combat.turnActive) {
    checks.push({ level: 'warn', reason: 'Not your turn' });
  }
  if (combat.economy[USED_FLAG[slot]]) {
    checks.push({ level: 'warn', reason: `${ECONOMY_LABEL[slot]} already used` });
  }
  return checks;
}

/** Marks part of the economy used (or available again). Outside combat it is not tracked. */
export function spendEconomy(live: Live, slot: EconomySlot, used = true) {
  if (live.combat) live.combat.economy[USED_FLAG[slot]] = used;
}

/** Removes matching effects and returns their names. Splices from the end to keep patches small. */
export function removeEffects(live: Live, matches: (effect: ActiveEffect) => boolean): string[] {
  const names: string[] = [];
  for (let index = live.effects.length - 1; index >= 0; index--) {
    const effect = live.effects[index];
    if (effect && matches(effect)) {
      names.unshift(effect.name);
      live.effects.splice(index, 1);
    }
  }
  return names;
}

/** End effects whose trigger fired (turn or rest); keeps concentration, drops its effect link. */
export function endTriggeredEffects(
  live: Live,
  matches: (endsOn: NonNullable<ActiveEffect['endsOn']>) => boolean,
): string[] {
  const ended = removeEffects(
    live,
    (effect) => effect.endsOn !== undefined && matches(effect.endsOn),
  );
  const concentration = live.concentration;
  if (
    concentration?.effectId !== undefined &&
    !live.effects.some((effect) => effect.id === concentration.effectId)
  ) {
    delete concentration.effectId;
  }
  return ended.map((name) => `${name} ended`);
}

/**
 * 2014 Invisibility ends for the target that attacks or casts, not for every invisible creature.
 * https://www.dndbeyond.com/spells/2159-invisibility
 * Only the local spell-created effects are known; possible upcast ally targets stay manual.
 */
export function endSelfInvisibility(live: Live, trigger: 'attack' | 'cast'): string[] {
  const ids = new Set(
    live.effects
      .filter((effect) => effect.sourceId === 'spell.invisibility')
      .map((effect) => effect.id),
  );
  if (ids.size === 0) return [];
  const linked = live.concentration?.effectId !== undefined && ids.has(live.concentration.effectId);
  removeEffects(live, (effect) => ids.has(effect.id));
  const notes = [`Invisibility on you ended (${trigger})`];
  if (linked && live.concentration) {
    if (live.concentration.spellId === 'spell.invisibility' && live.concentration.slotLevel === 2) {
      delete live.concentration;
      notes.push('concentration on Invisibility ended');
    } else {
      delete live.concentration.effectId;
      notes.push('concentration retained; other targets may still be affected');
    }
  }
  return notes;
}

/** Ends your concentration and every effect that depends on it. Returns the spell's name. */
export function dropConcentration(live: Live, registry: Registry): string | undefined {
  const concentration = live.concentration;
  if (!concentration) return undefined;
  const name = registry.get('spell', concentration.spellId).name;
  removeEffects(live, (effect) => effect.concentration);
  delete live.concentration;
  return name;
}

/** Incapacitated or dead ends concentration. Returns a log fragment when it ended. */
export function breakConcentrationIfIncapacitated(
  live: Live,
  registry: Registry,
): string | undefined {
  if (!live.concentration) return undefined;
  const cause = isDead(live)
    ? 'dead'
    : incapacitatedBy([...live.conditions, ...live.effects.flatMap((effect) => effect.conditions)]);
  if (!cause) return undefined;
  return `concentration on ${dropConcentration(live, registry)} ended (${cause})`;
}

export function isDead(live: Pick<LiveState, 'hp' | 'deathSaves' | 'exhaustion'>): boolean {
  return (
    (live.hp === 0 && live.deathSaves.fail >= DEATH_SAVES_NEEDED) ||
    live.exhaustion >= MAX_EXHAUSTION
  );
}

/**
 * Heals up to max HP; never lowers HP that is above max (exhaustion 4 halves max HP).
 * Regaining any HP from 0 resets death saves and wakes you.
 */
export function restoreHp(live: Live, amount: number, maxHp: number) {
  const before = live.hp;
  live.hp = Math.max(before, Math.min(maxHp, before + amount));
  if (before === 0 && live.hp > 0) {
    resetDeathSaves(live);
    removeCondition(live, 'unconscious');
  }
  return { before, after: live.hp };
}

export function resetDeathSaves(live: Live) {
  if (live.deathSaves.success !== 0 || live.deathSaves.fail !== 0) {
    live.deathSaves = { success: 0, fail: 0 };
  }
}

export function addCondition(live: Live, condition: Condition) {
  if (!live.conditions.includes(condition)) live.conditions.push(condition);
}

export function removeCondition(live: Live, condition: Condition) {
  const index = live.conditions.indexOf(condition);
  if (index >= 0) live.conditions.splice(index, 1);
}

/** Clears spent uses of features with one of these recharges. Returns the features' names. */
export function restoreFeatures(live: Live, sheet: Sheet, recharges: readonly Recharge[]) {
  const names: string[] = [];
  if (recharges.includes('short') && live.featureUsesSpent[SIGNATURE_SPELLS]) {
    delete live.featureUsesSpent[SIGNATURE_SPELLS];
    names.push('Signature Spells');
  }
  for (const { def, uses } of sheet.features) {
    if (!uses || !recharges.includes(uses.recharge)) continue;
    if ((live.featureUsesSpent[def.id] ?? 0) === 0) continue;
    delete live.featureUsesSpent[def.id];
    names.push(def.name);
  }
  // Free castings from feats and racial traits (Fey Touched, Infernal Legacy).
  for (const { def } of sheet.features) {
    const grant = def.spells;
    if (!grant || !live.featSpellsUsed) continue;
    const pickFree = grant.picks?.find((pick) => pick.free)?.free;
    let restored = false;
    for (const key of Object.keys(live.featSpellsUsed)) {
      const [featureId, spellId] = key.split('|');
      if (featureId !== def.id) continue;
      const free = grant.fixed?.find((row) => row.spellId === spellId)?.free ?? pickFree;
      if (!free || free === 'will' || !recharges.includes(free)) continue;
      delete live.featSpellsUsed[key];
      restored = true;
    }
    if (restored && !names.includes(def.name)) names.push(def.name);
  }
  return names;
}

/** Clears companions' spent uses with one of these recharges. Returns "Name: use" labels. */
export function restoreCompanionUses(
  live: Live,
  build: Pick<CharacterData['build'], 'companions'>,
  recharges: readonly Recharge[],
) {
  const labels: string[] = [];
  for (const companion of build.companions ?? []) {
    const state = live.companions?.[companion.id];
    if (!state) continue;
    for (const use of companion.uses) {
      if (!recharges.includes(use.recharge) || (state.usesSpent[use.id] ?? 0) === 0) continue;
      delete state.usesSpent[use.id];
      labels.push(`${companion.name}: ${use.name}`);
    }
  }
  return labels;
}

/** Companions whose timer has run out leave play. Returns their names. */
export function expireCompanions(
  live: Live,
  build: Pick<CharacterData['build'], 'companions'>,
  now: number,
) {
  const names: string[] = [];
  for (const companion of build.companions ?? []) {
    const state = live.companions?.[companion.id];
    if (state?.status !== 'active' || state.endsAt === undefined || state.endsAt > now) continue;
    state.status = 'dismissed';
    delete state.endsAt;
    names.push(companion.name);
  }
  return names;
}

export type ItemChange = {
  instanceId: string;
  /** `undefined` removes the field. */
  values: Partial<{
    [K in keyof LiveState['items'][string]]: LiveState['items'][string][K] | undefined;
  }>;
};

/** Apply live item edits. `original` is the pre-command map. */
export function changeLiveItems(
  live: Live,
  original: LiveState['items'],
  changes: readonly ItemChange[],
) {
  const merge = (base: LiveState['items'][string], values: ItemChange['values']) => {
    const next = { ...base, ...values };
    for (const key of Object.keys(values) as (keyof typeof values)[])
      if (values[key] === undefined) delete next[key];
    return next as LiveState['items'][string];
  };
  // Immer forbids inverse-patch traversal through these names. A legacy owned item can
  // still use "constructor", so replace the map only when an affected key needs it.
  if (
    changes.some(({ instanceId }) => instanceId === 'constructor' || instanceId === '__proto__')
  ) {
    live.items = {
      ...original,
      ...Object.fromEntries(
        changes.map(({ instanceId, values }) => [instanceId, merge(original[instanceId]!, values)]),
      ),
    };
    return;
  }
  for (const { instanceId, values } of changes) {
    const item = live.items[instanceId]!;
    for (const key of Object.keys(values) as (keyof typeof values)[]) {
      const value = values[key];
      if (value === undefined) delete item[key];
      else Object.assign(item, { [key]: value });
    }
  }
}

/**
 * Items whose charges recharge on one of these occasions: "regain all" refills now; a dice
 * regain waits for the player's roll (D117). Spent-out copies with quantity 0 are skipped.
 */
export function rechargeItems(
  live: Live,
  { build, registry }: Pick<CommandContext, 'build' | 'registry'>,
  original: LiveState['items'],
  recharges: readonly Recharge[],
) {
  const refilled: string[] = [];
  const pending: string[] = [];
  const changes: ItemChange[] = [];
  for (const { instanceId, itemId } of build.items) {
    const state = Object.hasOwn(original, instanceId) ? original[instanceId] : undefined;
    const def = registry.entries.get(itemId);
    if (!state || state.qty === 0 || def?.kind !== 'item' || !def.charges) continue;
    const { max, recharge, regain } = def.charges;
    if (!recharges.includes(recharge) || regain === undefined) continue;
    if ((state.charges ?? max) >= max) continue;
    if (regain === 'all') {
      changes.push({ instanceId, values: { charges: max, rechargePending: undefined } });
      refilled.push(def.name);
    } else if (!state.rechargePending) {
      changes.push({ instanceId, values: { rechargePending: true } });
      pending.push(def.name);
    }
  }
  if (changes.length > 0) changeLiveItems(live, original, changes);
  return [
    ...(refilled.length > 0 ? [`recharged ${refilled.join(', ')}`] : []),
    ...(pending.length > 0 ? [`roll to recharge ${pending.join(', ')}`] : []),
  ];
}

/** Keep elapsed time and persisted deadlines inside the schema's exact integer range. */
export function timeRangeChecks(start: number, seconds: number): Check[] {
  return Number.isSafeInteger(seconds) && seconds >= 0 && Number.isSafeInteger(start + seconds)
    ? []
    : [block('Time advance exceeds the supported game clock range')];
}

/** Move every running timer by the same amount, so the time each has left does not change. */
export function shiftTimers(live: Live, delta: number) {
  if (delta === 0) return;
  if (live.concentration?.endsAt !== undefined) live.concentration.endsAt += delta;
  for (const effect of live.effects) if (effect.endsAt !== undefined) effect.endsAt += delta;
  for (const companion of Object.values(live.companions ?? {}))
    if (companion.endsAt !== undefined) companion.endsAt += delta;
}

/** Ends what ran out by `end`: concentration, timed effects, companions. Returns log fragments. */
function expireTimers(live: Live, end: number, ctx: CommandContext) {
  const notes: string[] = [];
  const concentrationEnds = live.concentration?.endsAt;
  if (concentrationEnds !== undefined && concentrationEnds <= end) {
    notes.push(`${dropConcentration(live, ctx.registry)} ended`);
  }
  const expired = removeEffects(
    live,
    (effect) => effect.endsAt !== undefined && effect.endsAt <= end,
  );
  const concentration = live.concentration;
  if (
    concentration?.effectId !== undefined &&
    !live.effects.some((effect) => effect.id === concentration.effectId)
  ) {
    delete concentration.effectId;
  }
  notes.push(...expired.map((name) => `${name} ended`));
  notes.push(...expireCompanions(live, ctx.build, end).map((name) => `${name} expired`));
  return notes;
}

/**
 * Time passing within the day: rounds, casting times, rests. It never changes the day (D302).
 * When the clock would run past midnight it stops at the last second, and running timers move
 * back by the difference so they keep the time they have left. Returns log fragments.
 */
export function passTime(live: Live, seconds: number, ctx: CommandContext) {
  const start = live.clock.seconds;
  const end = start + seconds;
  const notes = expireTimers(live, end, ctx);
  const stop = Math.min(end, dayNumber(start) * SECONDS_PER_DAY - 1);
  live.clock.seconds = stop;
  if (stop === end) return notes;
  shiftTimers(live, stop - end);
  // Same-day rests stay in order: an earlier rest must not end "now" again.
  const last = live.lastLongRestEnd;
  if (last !== undefined && dayNumber(last) === dayNumber(start)) {
    const moved = Math.max(last + stop - end, (dayNumber(start) - 1) * SECONDS_PER_DAY);
    if (live.storedSpellItem?.restEnd === last) live.storedSpellItem.restEnd = moved;
    live.lastLongRestEnd = moved;
  }
  return notes;
}

/**
 * Moves to the morning of a later day: each day is 24 hours for running timers, and features
 * and items that recharge at dawn recharge once. Returns log fragments.
 */
export function passToDay(live: Live, day: number, ctx: CommandContext) {
  const start = live.clock.seconds;
  const end = start + (day - dayNumber(start)) * SECONDS_PER_DAY;
  const notes = expireTimers(live, end, ctx);
  live.clock.seconds = dayStart(day);
  shiftTimers(live, live.clock.seconds - end);
  const restored = [
    ...restoreFeatures(live, ctx.sheet, ['dawn']),
    ...restoreCompanionUses(live, ctx.build, ['dawn']),
  ];
  if (restored.length > 0) notes.push(`new day restored ${restored.join(', ')}`);
  notes.push(...rechargeItems(live, ctx, ctx.live.items, ['dawn']));
  return notes;
}

/** An effect id not used by any current effect: the base, else base-2, base-3, ... */
export function uniqueEffectId(live: Pick<LiveState, 'effects'>, base: string): string {
  const ids = new Set(live.effects.map((effect) => effect.id));
  if (!ids.has(base)) return base;
  let n = 2;
  while (ids.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

/** "Took 12 damage", plus notes: "Took 12 damage; Invisibility ended". */
export function withNotes(text: string, notes: readonly (string | undefined)[]): string {
  const kept = notes.filter((note): note is string => note !== undefined && note !== '');
  return kept.length > 0 ? `${text}; ${kept.join('; ')}` : text;
}

/** Current HP moves with the maximum, stays at least 1, and never revives a character at 0 (D60). */
export function hpAfterMaxChange(hp: number, before: number, after: number): number {
  return hp > 0 ? Math.min(after, Math.max(1, hp + (after - before))) : hp;
}

export function block(reason: string): Check {
  return { level: 'block', reason };
}

export function warn(reason: string): Check {
  return { level: 'warn', reason };
}

export function info(reason: string): Check {
  return { level: 'info', reason };
}

/** Block unless the value is a whole number in range. */
export function rangeCheck(label: string, value: number, min: number, max: number): Check[] {
  return Number.isInteger(value) && value >= min && value <= max
    ? []
    : [block(`${label} must be a whole number from ${min} to ${max}`)];
}

/** Block unless the value is a whole number of at least `min`. */
export function minCheck(label: string, value: number, min: number): Check[] {
  return Number.isInteger(value) && value >= min
    ? []
    : [block(`${label} must be a whole number of at least ${min}`)];
}

export function notInCombat({ live }: CommandContext): Check[] {
  return live.combat ? [] : [block('Not in combat')];
}

export function deadCheck({ live }: CommandContext): Check[] {
  return isDead(live) ? [block('You are dead')] : [];
}

/** Max HP after a change to build or live state (exhaustion 4 halves it, a level raises it). */
export function maxHpAfter(ctx: CommandContext, change: Partial<CharacterData>): number {
  const { campaign, build, live, registry } = ctx;
  return computeSheet({ campaign, build, live, ...change }, registry).maxHp.value;
}

/** Number of faces of a die name: "d8" → 8. */
export function faces(die: string): number {
  return Number(die.slice(1));
}

/** Lowest and highest total of dice like "2d4". */
export function diceRange(dice: string): { min: number; max: number } {
  const [count = 0, size = 0] = dice.split('d').map(Number);
  return { min: count, max: count * size };
}

/** "Bardic Inspiration 3/5 left". */
export function usesLeft(name: string, spent: number, max: number): string {
  return `${name} ${max - spent}/${max} left`;
}

export function featureName({ registry }: Pick<CommandContext, 'registry'>, id: string): string {
  return registry.entries.get(id)?.name ?? id;
}
