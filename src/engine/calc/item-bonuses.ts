import { characterRegistry, type Registry } from '../registry';
import type { CharacterBuild, FeatureDefenses, ItemBonuses, ItemDef, LiveState } from '../schema';
import type { Ability } from './abilities';
import { ownedItemDef } from './magic-equipment';
import { sumParts, type Part } from './stat';

export interface EquippedItem {
  instanceId: string;
  def: ItemDef;
}

export type ItemBonusState = 'active' | 'none-left' | 'needs-equip' | 'needs-attunement';

/** Always-on bonuses count while the item is present, equipped and, if it asks, attuned (D305). */
export function itemBonusState(
  def: Pick<ItemDef, 'attunement'>,
  live: { qty: number; equipped: boolean; attuned: boolean } | undefined,
): ItemBonusState {
  if (!live || live.qty <= 0) return 'none-left';
  if (!live.equipped) return 'needs-equip';
  return def.attunement && !live.attuned ? 'needs-attunement' : 'active';
}

const liveItem = (live: Pick<LiveState, 'items'>, instanceId: string) =>
  Object.hasOwn(live.items, instanceId) ? live.items[instanceId] : undefined;

/** Present, equipped items in inventory order. */
export function equippedItems(
  build: Pick<CharacterBuild, 'items' | 'customItems'>,
  live: Pick<LiveState, 'items'>,
  bundled: Registry,
): EquippedItem[] {
  const registry = characterRegistry(bundled, build);
  return build.items.flatMap((owned) => {
    const { instanceId } = owned;
    const state = liveItem(live, instanceId);
    if (!state?.equipped || state.qty <= 0) return [];
    return [{ instanceId, def: ownedItemDef(owned, registry) }];
  });
}

/** The body armor and shield that count for AC: the first equipped of each. */
export function wornArmorItems(equipped: readonly EquippedItem[]) {
  return {
    body: equipped.find(({ def }) => def.armor && def.armor.category !== 'shield'),
    shield: equipped.find(({ def }) => def.armor?.category === 'shield'),
  };
}

type ActiveItem = EquippedItem & { bonuses: ItemBonuses };

/** Active bonuses. A second copy of the same item adds nothing, except to its own attacks. */
export function activeItemBonuses(
  equipped: readonly EquippedItem[],
  live: Pick<LiveState, 'items'>,
) {
  const active = equipped.flatMap((item): ActiveItem[] =>
    item.def.bonuses && itemBonusState(item.def, liveItem(live, item.instanceId)) === 'active'
      ? [{ ...item, bonuses: item.def.bonuses }]
      : [],
  );
  const unique = active.filter(
    ({ def }, index) => active.findIndex((other) => other.def.id === def.id) === index,
  );
  const parts = (key: 'saves' | 'checks' | 'speed'): Part[] =>
    unique.flatMap(({ def, bonuses }) => {
      const value = bonuses[key];
      return value === undefined ? [] : [{ label: def.name, value }];
    });
  return {
    unique,
    parts,
    /** Armor and shields add their bonus only as the suit or shield that sets your AC. */
    ac(): Part[] {
      const { body, shield } = wornArmorItems(equipped);
      const worn = active.flatMap(({ instanceId, def, bonuses }) =>
        def.armor &&
        bonuses.ac !== undefined &&
        (instanceId === body?.instanceId || instanceId === shield?.instanceId)
          ? [{ label: magicLabel(def), value: bonuses.ac }]
          : [],
      );
      const other = unique.flatMap(({ def, bonuses }) =>
        !def.armor && bonuses.ac !== undefined && !(bonuses.acUnarmored && (body || shield))
          ? [{ label: def.name, value: bonuses.ac }]
          : [],
      );
      return [...worn, ...other];
    },
    /** AC formulas for a body without armor; a shield still adds to them. */
    unarmored(dexMod: number): { shield: true; parts: Part[] }[] {
      return unique.flatMap(({ def, bonuses }) => {
        if (!bonuses.unarmored) return [];
        const { base, maxDex } = bonuses.unarmored;
        const dex = maxDex === undefined ? dexMod : Math.min(dexMod, maxDex);
        return [
          {
            shield: true as const,
            parts: [
              { label: def.name, value: base },
              ...(maxDex === 0 ? [] : [{ label: 'DEX', value: dex }]),
            ],
          },
        ];
      });
    },
    /** Score increases first, each up to its own maximum; then the highest fixed score. */
    score(ability: Ability, before: number): Part[] {
      const result: Part[] = [];
      let score = before;
      for (const { def, bonuses } of unique) {
        const rule = bonuses.scores?.[ability];
        if (!rule || !('add' in rule)) continue;
        const value =
          rule.max === undefined ? rule.add : Math.min(rule.add, Math.max(0, rule.max - score));
        if (value === 0) continue;
        result.push({ label: def.name, value });
        score += value;
      }
      const fixed = unique
        .flatMap(({ def, bonuses }) => {
          const rule = bonuses.scores?.[ability];
          return rule && 'set' in rule ? [{ label: def.name, value: rule.set }] : [];
        })
        .sort((a, b) => b.value - a.value)[0];
      if (fixed && fixed.value > score)
        result.push({ label: `${fixed.label} (sets ${fixed.value})`, value: fixed.value - score });
      return result;
    },
    /** A weapon's bonus is its own; other items add theirs to every weapon they name. */
    weapon(instanceId: string, weapon: ItemDef): { attack: Part[]; damage: Part[] } {
      const pick = (key: 'attack' | 'damage'): Part[] => [
        ...active.flatMap((item) => {
          const value = item.bonuses[key];
          return item.def.weapon && item.instanceId === instanceId && value !== undefined
            ? [{ label: magicLabel(item.def), value }]
            : [];
        }),
        ...unique.flatMap(({ def, bonuses }) => {
          const value = bonuses[key];
          const fits =
            !bonuses.weaponIds ||
            bonuses.weaponIds.some((id) => id === weapon.id || id === weapon.baseItemId);
          return !def.weapon && value !== undefined && fits ? [{ label: def.name, value }] : [];
        }),
      ];
      return { attack: pick('attack'), damage: pick('damage') };
    },
    spell(key: 'spellAttack' | 'spellDc', classId: string): Part[] {
      return unique.flatMap(({ def, bonuses }) => {
        const value = bonuses[key];
        return value !== undefined &&
          (!bonuses.spellClasses || bonuses.spellClasses.includes(classId))
          ? [{ label: def.name, value }]
          : [];
      });
    },
    /** The best minimum walking speed, which also ignores load and heavy armor. */
    minimumSpeed(): Part | undefined {
      return unique
        .flatMap(({ def, bonuses }) =>
          bonuses.minimumSpeed === undefined
            ? []
            : [{ label: def.name, value: bonuses.minimumSpeed }],
        )
        .sort((a, b) => b.value - a.value)[0];
    },
    defenses: unique.flatMap(({ def, bonuses }) =>
      bonuses.defenses ? [{ name: def.name, defenses: bonuses.defenses }] : [],
    ),
  };
}

/** The base weapon or armor already has a row under the item's name. */
const magicLabel = (def: ItemDef) => `${def.name} (magic bonus)`;

/** Damage defenses from active items. */
export function itemDefenses(
  build: Pick<CharacterBuild, 'items' | 'customItems'>,
  live: Pick<LiveState, 'items'>,
  registry: Registry,
): { name: string; defenses: FeatureDefenses }[] {
  return activeItemBonuses(equippedItems(build, live, registry), live).defenses;
}

/**
 * The score the character earned, without magic items. Ability increases stop at 20 on this
 * score, so a belt that sets STR to 25 does not block one (D307).
 */
export function earnedScore(
  abilities: Record<Ability, { score: { value: number }; itemBonus?: number }>,
  ability: Ability,
): number {
  return abilities[ability].score.value - (abilities[ability].itemBonus ?? 0);
}

export const itemScoreBonus = (parts: readonly Part[]) => sumParts([...parts]).value;

/** The active items that change CON, and with it max HP. */
export function constitutionItems(
  build: Pick<CharacterBuild, 'items' | 'customItems'>,
  live: Pick<LiveState, 'items'>,
  registry: Registry,
): string {
  const items = activeItemBonuses(equippedItems(build, live, registry), live).unique;
  return JSON.stringify(
    items.flatMap(({ def, bonuses }) =>
      bonuses.scores?.CON ? [[def.id, bonuses.scores.CON]] : [],
    ),
  );
}
