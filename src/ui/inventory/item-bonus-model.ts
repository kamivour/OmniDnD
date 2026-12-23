import { ABILITIES, type Ability } from '../../engine/calc/abilities';
import type { DamageType } from '../../engine/rules2014';
import type { Registry } from '../../engine/registry';
import type { ItemBonuses, ItemDef } from '../../engine/schema';

/** The bonuses a player can give a custom item (D305), in menu order. */
export const BONUS_TYPES = {
  ac: 'AC',
  saves: 'Saving throws',
  checks: 'Ability checks',
  attack: 'Attack rolls',
  damage: 'Damage rolls',
  spellAttack: 'Spell attack rolls',
  spellDc: 'Spell save DC',
  speed: 'Speed (ft)',
  scoreSet: 'Ability score becomes',
  scoreAdd: 'Ability score bonus',
  unarmored: 'AC without armor (+ DEX)',
  resistances: 'Resistance',
  immunities: 'Damage immunity',
  vulnerabilities: 'Vulnerability',
} as const;
export type BonusType = keyof typeof BONUS_TYPES;

const NUMBERS = ['ac', 'saves', 'checks', 'attack', 'damage', 'spellAttack', 'spellDc'] as const;
const DEFENSES = ['resistances', 'immunities', 'vulnerabilities'] as const;
/** The usual limit for a score increase, unless a saved item says otherwise. */
const SCORE_CAP = 20;

export type BonusRow = {
  type: BonusType;
  /** Text the player types; unused by defenses. */
  value: string;
  ability: Ability;
  damageType: DamageType;
  /** Highest score a score bonus can reach; undefined for no limit. */
  cap?: number;
};

export function newBonusRow(type: BonusType = 'ac'): BonusRow {
  return { type, value: '', ability: 'STR', damageType: 'fire', cap: SCORE_CAP };
}

export const bonusDetail = (type: BonusType): 'ability' | 'damageType' | undefined =>
  type === 'scoreSet' || type === 'scoreAdd'
    ? 'ability'
    : (DEFENSES as readonly string[]).includes(type)
      ? 'damageType'
      : undefined;

export const bonusHasValue = (type: BonusType) => bonusDetail(type) !== 'damageType';

/** One editable row per saved bonus. */
export function bonusRows(bonuses: ItemBonuses | undefined): BonusRow[] {
  if (!bonuses) return [];
  const row = (type: BonusType, value: number, rest: Partial<BonusRow> = {}): BonusRow => ({
    ...newBonusRow(type),
    value: String(value),
    ...rest,
  });
  return [
    ...[...NUMBERS, 'speed' as const].flatMap((type) =>
      bonuses[type] === undefined ? [] : [row(type, bonuses[type])],
    ),
    ...ABILITIES.flatMap((ability) => {
      const rule = bonuses.scores?.[ability];
      if (!rule) return [];
      return 'set' in rule
        ? [row('scoreSet', rule.set, { ability })]
        : [row('scoreAdd', rule.add, { ability, cap: rule.max })];
    }),
    ...(bonuses.unarmored ? [row('unarmored', bonuses.unarmored.base)] : []),
    ...DEFENSES.flatMap((type) =>
      (bonuses.defenses?.[type] ?? []).map((damageType) => ({
        ...newBonusRow(type),
        damageType,
      })),
    ),
  ];
}

const RANGES: Partial<Record<BonusType, [number, number]>> = {
  speed: [-60, 60],
  scoreSet: [1, 30],
  scoreAdd: [1, 10],
  unarmored: [10, 25],
};

/**
 * Turn the rows into bonuses. Limits the form cannot show, such as "only longbows" on an imported
 * item, are kept from the saved definition while the bonus they limit is still there.
 */
export function buildItemBonuses(
  rows: readonly BonusRow[],
  saved?: ItemBonuses,
): { bonuses?: ItemBonuses; errors: string[] } {
  const errors = new Set<string>();
  const seen = new Set<string>();
  const next: ItemBonuses = {};
  for (const { type, value, ability, damageType, cap } of rows) {
    const detail = bonusDetail(type);
    const label =
      detail === 'ability'
        ? `${ability} score`
        : detail
          ? `${BONUS_TYPES[type]} to ${damageType}`
          : BONUS_TYPES[type];
    if (seen.has(label)) errors.add(`${label} is listed twice.`);
    seen.add(label);
    if (type === 'resistances' || type === 'immunities' || type === 'vulnerabilities') {
      next.defenses = {
        ...next.defenses,
        [type]: [...(next.defenses?.[type] ?? []), damageType],
      };
      continue;
    }
    const [min, max] = RANGES[type] ?? [-10, 10];
    const text = value.trim().replace(/^[−–]/, '-');
    const amount = /^[+-]?\d+$/.test(text) ? Number(text) : NaN;
    if (!(amount >= min && amount <= max) || amount === 0) {
      errors.add(
        `${label}: enter a whole number from ${min} to ${max}${min < 0 ? ', not 0' : ''}.`,
      );
      continue;
    }
    if (type === 'scoreSet') next.scores = { ...next.scores, [ability]: { set: amount } };
    else if (type === 'scoreAdd')
      next.scores = {
        ...next.scores,
        [ability]: { add: amount, ...(cap === undefined ? {} : { max: cap }) },
      };
    else if (type === 'unarmored') next.unarmored = { ...saved?.unarmored, base: amount };
    else next[type] = amount;
  }
  if (errors.size > 0) return { errors: [...errors] };
  if (saved?.acUnarmored && next.ac !== undefined) next.acUnarmored = true;
  if (saved?.weaponIds && (next.attack ?? next.damage) !== undefined)
    next.weaponIds = saved.weaponIds;
  if (saved?.spellClasses && (next.spellAttack ?? next.spellDc) !== undefined)
    next.spellClasses = saved.spellClasses;
  if (saved?.minimumSpeed !== undefined) next.minimumSpeed = saved.minimumSpeed;
  return Object.keys(next).length > 0 ? { bonuses: next, errors: [] } : { errors: [] };
}

const signed = (value: number) => (value < 0 ? `−${-value}` : `+${value}`);

/** Short lines for what an item adds, such as "+1 AC" or "Resistance to fire". */
export function itemBonusTexts(def: Pick<ItemDef, 'bonuses'>, registry: Registry): string[] {
  const { bonuses } = def;
  if (!bonuses) return [];
  const names = (kind: 'item' | 'class', ids: readonly string[] | undefined, before: string) =>
    ids ? ` ${before} ${ids.map((id) => registry.get(kind, id).name).join(', ')}` : '';
  /** Two bonuses of the same size read as one: "+1 attack and damage". */
  const pair = (
    first: number | undefined,
    second: number | undefined,
    labels: [string, string],
    limit: string,
  ) =>
    first !== undefined && first === second
      ? [`${signed(first)} ${labels[0]} and ${labels[1]}${limit}`]
      : [first, second].flatMap((value, index) =>
          value === undefined ? [] : [`${signed(value)} ${labels[index]}${limit}`],
        );
  const { unarmored, scores, defenses } = bonuses;
  return [
    ...(bonuses.ac === undefined
      ? []
      : [`${signed(bonuses.ac)} AC${bonuses.acUnarmored ? ' without armor or shield' : ''}`]),
    ...(unarmored
      ? [
          `AC ${unarmored.base}${
            unarmored.maxDex === 0
              ? ''
              : unarmored.maxDex === undefined
                ? ' + DEX'
                : ` + DEX (up to ${unarmored.maxDex})`
          } without armor`,
        ]
      : []),
    ...(bonuses.saves === undefined ? [] : [`${signed(bonuses.saves)} saving throws`]),
    ...(bonuses.checks === undefined ? [] : [`${signed(bonuses.checks)} ability checks`]),
    ...pair(
      bonuses.attack,
      bonuses.damage,
      ['attack', 'damage'],
      names('item', bonuses.weaponIds, 'with'),
    ),
    ...pair(
      bonuses.spellAttack,
      bonuses.spellDc,
      ['spell attack', 'spell save DC'],
      names('class', bonuses.spellClasses, 'for'),
    ),
    ...(bonuses.speed === undefined ? [] : [`${signed(bonuses.speed)} ft speed`]),
    ...(bonuses.minimumSpeed === undefined ? [] : [`Speed at least ${bonuses.minimumSpeed} ft`]),
    ...ABILITIES.flatMap((ability) => {
      const rule = scores?.[ability];
      if (!rule) return [];
      return 'set' in rule
        ? [`${ability} ${rule.set} if lower`]
        : [`+${rule.add} ${ability}${rule.max === undefined ? '' : ` (up to ${rule.max})`}`];
    }),
    ...(['resistances', 'immunities', 'vulnerabilities'] as const).flatMap((type) =>
      defenses?.[type]?.length
        ? [
            `${{ resistances: 'Resistance', immunities: 'Immunity', vulnerabilities: 'Vulnerability' }[type]} to ${defenses[type].join(', ')}`,
          ]
        : [],
    ),
  ];
}
