import { DEATH_SAVES_NEEDED, type DamageType } from '../rules2014';
import type { CharacterBuild, FeatureDefenses, LiveState } from '../schema';
import type { Registry } from '../registry';
import type { Sheet } from './sheet';
import { infusionDefenses } from './infusions';
import { itemDefenses } from './item-bonuses';

/** One amount the player entered; no type is untyped damage, which no defense changes. */
export interface DamagePart {
  amount: number;
  type?: DamageType;
}

export interface DefenseSource {
  name: string;
  defenses: FeatureDefenses;
}

export type DefenseKind = 'immunity' | 'resistance' | 'vulnerability';

export interface HitLine {
  type?: DamageType;
  /** Same-type parts added together, before any defense. */
  raw: number;
  amount: number;
  /** Defenses that changed this line, with the features or effects that give them. */
  applied: { kind: DefenseKind; sources: string[] }[];
  /** The player said this type's defenses do not apply to this hit. */
  ignored: { kind: DefenseKind; sources: string[] }[];
}

export interface HitResult {
  raw: number;
  total: number;
  lines: HitLine[];
}

/** Every recorded damage defense: features, active items, infusions and effects on you. */
export function characterDefenseSources(
  state: { build: CharacterBuild; live: LiveState },
  sheet: Pick<Sheet, 'features'>,
  registry: Registry,
): DefenseSource[] {
  return [
    ...sheet.features.flatMap(({ def }) =>
      def.defenses ? [{ name: def.name, defenses: def.defenses }] : [],
    ),
    ...itemDefenses(state.build, state.live, registry),
    ...infusionDefenses(state.build, state.live, registry),
    ...state.live.effects.flatMap((effect) =>
      effect.defenses ? [{ name: effect.name, defenses: effect.defenses }] : [],
    ),
  ];
}

const KIND_FIELD = {
  immunity: 'immunities',
  resistance: 'resistances',
  vulnerability: 'vulnerabilities',
} as const satisfies Record<DefenseKind, keyof FeatureDefenses>;

function defensesFor(sources: readonly DefenseSource[], type: DamageType) {
  return (Object.keys(KIND_FIELD) as DefenseKind[]).flatMap((kind) => {
    const names = [
      ...new Set(
        sources
          .filter(({ defenses }) => defenses[KIND_FIELD[kind]]?.includes(type))
          .map(({ name }) => name),
      ),
    ];
    return names.length > 0 ? [{ kind, sources: names }] : [];
  });
}

/**
 * PHB 2014: add parts of the same type first, then apply defenses. Immunity takes the line to
 * 0. Resistance halves (rounded down) and vulnerability doubles; several instances count once,
 * and resistance comes before vulnerability. Defenses come before temporary HP.
 */
export function resolveHit(
  parts: readonly DamagePart[],
  sources: readonly DefenseSource[],
  ignore: readonly DamageType[] = [],
): HitResult {
  const groups = new Map<DamageType | undefined, number>();
  for (const part of parts) groups.set(part.type, (groups.get(part.type) ?? 0) + part.amount);
  const lines = [...groups].map(([type, raw]): HitLine => {
    const found = type ? defensesFor(sources, type) : [];
    const ignored = type !== undefined && ignore.includes(type);
    const applied = ignored ? [] : found;
    const has = (kind: DefenseKind) => applied.some((entry) => entry.kind === kind);
    let amount = raw;
    if (has('immunity')) amount = 0;
    else {
      if (has('resistance')) amount = Math.floor(amount / 2);
      if (has('vulnerability')) amount *= 2;
    }
    const used = has('immunity') ? applied.filter(({ kind }) => kind === 'immunity') : applied;
    return { type, raw, amount, applied: used, ignored: ignored ? found : [] };
  });
  return {
    raw: lines.reduce((sum, line) => sum + line.raw, 0),
    total: lines.reduce((sum, line) => sum + line.amount, 0),
    lines,
  };
}

export type DamageResult = 'none' | 'hurt' | 'down' | 'instant-death' | 'failures';

export interface DamageOutcome {
  absorbed: number;
  tempHp: number;
  hpBefore: number;
  hp: number;
  result: DamageResult;
  /** Death save failures added at 0 HP (a critical hit adds two). */
  failures: number;
  /** Damage at 0 HP while stable starts the death save count over. */
  resetsStable: boolean;
  dead: boolean;
}

/**
 * Temp HP absorb damage first. Damage that drops you to 0 HP knocks you unconscious, or kills
 * you outright when the rest equals your max HP. Damage at 0 HP adds death save failures.
 */
export function damageOutcome(
  live: Pick<LiveState, 'hp' | 'tempHp' | 'deathSaves'>,
  maxHp: number,
  amount: number,
  critical = false,
): DamageOutcome {
  const absorbed = Math.min(live.tempHp, amount);
  const rest = amount - absorbed;
  const base = {
    absorbed,
    tempHp: live.tempHp - absorbed,
    hpBefore: live.hp,
    failures: 0,
    resetsStable: false,
    dead: false,
  };
  if (live.hp > 0) {
    if (rest < live.hp) return { ...base, hp: live.hp - rest, result: rest > 0 ? 'hurt' : 'none' };
    const instant = rest - live.hp >= maxHp;
    return { ...base, hp: 0, result: instant ? 'instant-death' : 'down', dead: instant };
  }
  if (rest >= maxHp) return { ...base, hp: 0, result: 'instant-death', dead: true };
  if (amount <= 0) return { ...base, hp: 0, result: 'none' };
  const resetsStable = live.deathSaves.success >= DEATH_SAVES_NEEDED;
  const failures = critical ? 2 : 1;
  const before = resetsStable ? 0 : live.deathSaves.fail;
  return {
    ...base,
    hp: 0,
    result: 'failures',
    failures,
    resetsStable,
    dead: before + failures >= DEATH_SAVES_NEEDED,
  };
}
