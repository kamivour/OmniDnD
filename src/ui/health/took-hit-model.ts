import {
  characterDefenseSources,
  damageOutcome,
  resolveHit,
  type DamageOutcome,
  type DamagePart,
  type HitLine,
  type HitResult,
} from '../../engine/calc/damage';
import type { CharacterState, Sheet } from '../../engine/calc/sheet';
import { concentrationSaveDc } from '../../engine/commands';
import type { Registry } from '../../engine/registry';
import type { DamageType } from '../../engine/rules2014';

export interface HitRow {
  key: number;
  amount: string;
  type: DamageType | '';
}

/** Whole numbers only; blank and zero rows are left out. */
export function rowParts(rows: readonly HitRow[]): DamagePart[] {
  return rows.flatMap((row) => {
    const amount = /^\d{1,5}$/.test(row.amount.trim()) ? Number(row.amount) : 0;
    if (amount <= 0) return [];
    return [row.type ? { amount, type: row.type } : { amount }];
  });
}

export interface HitPreview {
  hit: HitResult;
  outcome: DamageOutcome;
  concentration?: { spell: string; dc: number };
}

export function hitPreview(
  state: CharacterState,
  sheet: Sheet,
  registry: Registry,
  parts: readonly DamagePart[],
  ignore: readonly DamageType[],
  critical: boolean,
): HitPreview {
  const hit = resolveHit(parts, characterDefenseSources(state, sheet, registry), ignore);
  const outcome = damageOutcome(state.live, sheet.maxHp.value, hit.total, critical);
  const concentration = state.live.concentration;
  return {
    hit,
    outcome,
    ...(concentration && hit.total > 0 && outcome.hp > 0
      ? {
          concentration: {
            spell: registry.get('spell', concentration.spellId).name,
            dc: concentrationSaveDc(hit.total),
          },
        }
      : {}),
  };
}

const VERB = { immunity: 'immune', resistance: 'halved', vulnerability: 'doubled' } as const;
const NOUN = { immunity: 'immunity', resistance: 'resistance', vulnerability: 'vulnerability' };

export function lineText(line: HitLine): string {
  const label = `${line.raw} ${line.type ?? 'untyped'}`;
  if (line.applied.length === 0) return label;
  const how = line.applied.map(({ kind }) => VERB[kind]).join(', then ');
  return `${label} → ${line.amount} (${how})`;
}

/** The defenses on a line, applied or ruled out, for the "applies" toggle. */
export function defenseText(line: HitLine): string | undefined {
  const found = line.applied.length > 0 ? line.applied : line.ignored;
  if (found.length === 0 || !line.type) return undefined;
  return found
    .map(({ kind, sources }) => `${line.type} ${NOUN[kind]} (${sources.join(', ')})`)
    .join(' · ');
}

export function outcomeText(outcome: DamageOutcome): string | undefined {
  switch (outcome.result) {
    case 'down':
      return 'Drops to 0 HP and falls unconscious.';
    case 'instant-death':
      return 'Instant death: the damage left over reaches your maximum HP.';
    case 'failures': {
      const count = `${outcome.failures} death save ${outcome.failures === 1 ? 'failure' : 'failures'}`;
      const stable = outcome.resetsStable ? ' You are no longer stable.' : '';
      return `${count}.${stable}${outcome.dead ? ' That is your third: you die.' : ''}`;
    }
    default:
      return undefined;
  }
}

/** Spell names for the source field, sorted. */
export function spellNames(registry: Registry): string[] {
  return [...registry.entries.values()]
    .flatMap((entry) => (entry.kind === 'spell' ? [entry.name] : []))
    .sort((a, b) => a.localeCompare(b));
}

/** The spell a typed source names exactly (any case), so the log can link it. */
export function spellNamed(registry: Registry, text: string): string | undefined {
  const wanted = text.trim().toLowerCase();
  if (!wanted) return undefined;
  for (const entry of registry.entries.values()) {
    if (entry.kind === 'spell' && entry.name.toLowerCase() === wanted) return entry.id;
  }
  return undefined;
}
