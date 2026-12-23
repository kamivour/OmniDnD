import type { Registry } from '../registry';
import { CUSTOM_ITEM_PREFIX, type ItemDef } from '../schema';

type Weapon = NonNullable<ItemDef['weapon']>;
type Armor = NonNullable<ItemDef['armor']>;

interface EquipmentReference {
  /** The SRD header names either one base item or a set of eligible bases. */
  bases?: readonly string[];
  fit?: string;
  ammunition?: true;
  weapon?: Partial<Weapon>;
  weaponBonus?: number;
  armorBonus?: number;
  ignoreArmorPenalties?: true;
  /** The wearer counts as proficient with this armor. */
  proficient?: true;
  attunement?: string;
  note?: string;
}

const axes = ['item.battleaxe', 'item.greataxe', 'item.handaxe'];
const slashingSwords = ['item.greatsword', 'item.longsword', 'item.scimitar'];
const swords = [...slashingSwords, 'item.rapier', 'item.shortsword'];
const bodyArmor = [
  'item.padded-armor',
  'item.leather-armor',
  'item.studded-leather-armor',
  'item.hide-armor',
  'item.chain-shirt',
  'item.scale-mail',
  'item.breastplate',
  'item.half-plate-armor',
  'item.ring-mail',
  'item.chain-mail',
  'item.splint-armor',
  'item.plate-armor',
];
const mediumOrHeavy = bodyArmor.slice(3);
const anySword = { bases: swords, fit: 'Any sword' };
const anyArmor = { bases: bodyArmor, fit: 'Light, medium or heavy armor' };
const shield = { bases: ['item.shield'] };
const dragonScale = { bases: ['item.scale-mail'], armorBonus: 1 };
const ammunition = { ammunition: true, fit: 'Any ammunition' } as const;
const anyWeapon = { fit: 'Any weapon' };
const sickle = { bases: ['item.sickle'] };
/** 2014 DMG ch. 7: a magic staff also works as a quarterstaff unless its text says otherwise. */
const staff = { bases: ['item.quarterstaff'] };

/** Which base weapon or armor a magic item uses, and its own plus (2014). */
export const equipmentReferences: Partial<Record<string, EquipmentReference>> = {
  'item.adamantine-armor': {
    bases: mediumOrHeavy.filter((id) => id !== 'item.hide-armor'),
    fit: 'Medium or heavy armor, except hide',
  },
  'item.ammunition-1': { ...ammunition, weaponBonus: 1 },
  'item.ammunition-2': { ...ammunition, weaponBonus: 2 },
  'item.ammunition-3': { ...ammunition, weaponBonus: 3 },
  'item.animated-shield': shield,
  'item.armor-of-gleaming': { bases: mediumOrHeavy, fit: 'Medium or heavy armor' },
  'item.armor-1': { ...anyArmor, armorBonus: 1 },
  'item.armor-2': { ...anyArmor, armorBonus: 2 },
  'item.armor-3': { ...anyArmor, armorBonus: 3 },
  'item.armor-of-invulnerability': { bases: ['item.plate-armor'] },
  'item.armor-of-resistance': anyArmor,
  'item.armor-of-vulnerability': { bases: ['item.plate-armor'] },
  'item.arrow-catching-shield': { ...shield, note: '+2 additional AC against ranged attacks.' },
  'item.arrow-of-slaying': { ammunition: true, fit: 'Arrow' },
  'item.berserker-axe': { bases: axes, fit: 'Any axe', weaponBonus: 1 },
  'item.cast-off-armor': anyArmor,
  'item.dagger-of-venom': { bases: ['item.dagger'], weaponBonus: 1 },
  'item.dancing-sword': anySword,
  'item.defender': {
    ...anySword,
    weaponBonus: 3,
    note: 'You can move some or all of this bonus to AC under the conditions in the item rules.',
  },
  'item.demon-armor': {
    bases: ['item.plate-armor'],
    armorBonus: 1,
    note: 'Clawed unarmed strikes use 1d8 slashing and gain +1 to attack and damage.',
  },
  'item.devotees-censer': { bases: ['item.flail'] },
  'item.dragon-scale-mail-black': dragonScale,
  'item.dragon-scale-mail-blue': dragonScale,
  'item.dragon-scale-mail-brass': dragonScale,
  'item.dragon-scale-mail-bronze': dragonScale,
  'item.dragon-scale-mail-copper': dragonScale,
  'item.dragon-scale-mail-gold': dragonScale,
  'item.dragon-scale-mail-green': dragonScale,
  'item.dragon-scale-mail-red': dragonScale,
  'item.dragon-scale-mail-silver': dragonScale,
  'item.dragon-scale-mail-white': dragonScale,
  'item.dragon-slayer': { ...anySword, weaponBonus: 1 },
  'item.dwarven-plate': { bases: ['item.plate-armor'], armorBonus: 2 },
  'item.dwarven-thrower': {
    bases: ['item.warhammer'],
    weaponBonus: 3,
    attunement: 'Dwarf',
    weapon: { properties: ['thrown', 'versatile'], range: { normal: 20, long: 60 } },
    note: 'Thrown hits deal an extra 1d8 damage, or 2d8 against giants. It returns after the attack.',
  },
  'item.elven-chain': {
    bases: ['item.chain-shirt'],
    armorBonus: 1,
    proficient: true,
    note: 'You count as proficient with this armor.',
  },
  'item.flame-tongue': { ...anySword, note: 'While lit, hits deal an extra 2d6 fire damage.' },
  'item.frost-brand': { ...anySword, note: 'Hits deal an extra 1d6 cold damage.' },
  'item.giant-slayer': { bases: [...axes, ...swords], fit: 'Any axe or sword', weaponBonus: 1 },
  'item.glamoured-studded-leather-armor': { bases: ['item.studded-leather-armor'], armorBonus: 1 },
  'item.hammer-of-thunderbolts': {
    bases: ['item.maul'],
    weaponBonus: 1,
    note: 'Giant’s Bane requires attunement while wearing a belt of giant strength and gauntlets of ogre power. That property gives its charged throw a 20/60 ft range.',
  },
  'item.holy-avenger': { ...anySword, weaponBonus: 3, attunement: 'Paladin' },
  'item.javelin-of-lightning': {
    bases: ['item.javelin'],
    note: 'The lightning effect has its own range of up to 120 ft.',
  },
  'item.luck-blade': { ...anySword, weaponBonus: 1 },
  'item.mace-of-disruption': { bases: ['item.mace'] },
  'item.mace-of-smiting': {
    bases: ['item.mace'],
    weaponBonus: 1,
    note: 'The weapon bonus is +3 against constructs.',
  },
  'item.mace-of-terror': { bases: ['item.mace'] },
  'item.mithral-armor': {
    bases: mediumOrHeavy,
    fit: 'Medium or heavy armor',
    ignoreArmorPenalties: true,
    note: 'Mithral removes the usual Strength requirement and Stealth disadvantage.',
  },
  'item.moon-sickle-1': { ...sickle, weaponBonus: 1 },
  'item.moon-sickle-2': { ...sickle, weaponBonus: 2 },
  'item.moon-sickle-3': { ...sickle, weaponBonus: 3 },
  'item.moon-touched-sword': anySword,
  'item.nine-lives-stealer': { ...anySword, weaponBonus: 2 },
  'item.oathbow': { bases: ['item.longbow'] },
  'item.plate-armor-of-etherealness': { bases: ['item.plate-armor'] },
  'item.scimitar-of-speed': { bases: ['item.scimitar'], weaponBonus: 2 },
  'item.shield-of-expression': shield,
  'item.shield-of-missile-attraction': shield,
  'item.spellguard-shield': shield,
  'item.smoldering-armor': { bases: [...bodyArmor, 'item.shield'], fit: 'Any armor' },
  'item.staff-of-adornment': staff,
  'item.staff-of-birdcalls': staff,
  'item.staff-of-charming': staff,
  'item.staff-of-fire': staff,
  'item.staff-of-flowers': staff,
  'item.staff-of-frost': staff,
  'item.staff-of-healing': staff,
  'item.staff-of-power': { ...staff, weaponBonus: 2 },
  'item.staff-of-striking': { ...staff, weaponBonus: 3 },
  'item.staff-of-swarming-insects': staff,
  'item.staff-of-the-magi': { ...staff, weaponBonus: 2 },
  'item.staff-of-the-python': staff,
  'item.staff-of-the-woodlands': { ...staff, weaponBonus: 2 },
  'item.staff-of-thunder-and-lightning': { ...staff, weaponBonus: 2 },
  'item.staff-of-withering': staff,
  'item.sun-blade': {
    bases: ['item.longsword'],
    weaponBonus: 2,
    weapon: { properties: ['finesse', 'versatile'], damageType: 'radiant' },
    note: 'These weapon stats apply with the blade active.',
  },
  'item.sword-of-life-stealing': anySword,
  'item.sword-of-sharpness': { bases: slashingSwords, fit: 'Any sword that deals slashing damage' },
  'item.sword-of-wounding': anySword,
  'item.trident-of-fish-command': { bases: ['item.trident'] },
  'item.unbreakable-arrow': { ammunition: true, fit: 'Arrow' },
  'item.vicious-weapon': anyWeapon,
  'item.vorpal-sword': {
    bases: slashingSwords,
    fit: 'Any sword that deals slashing damage',
    weaponBonus: 3,
  },
  'item.walloping-ammunition': ammunition,
  'item.weapon-1': { ...anyWeapon, weaponBonus: 1 },
  'item.weapon-2': { ...anyWeapon, weaponBonus: 2 },
  'item.weapon-3': { ...anyWeapon, weaponBonus: 3 },
};

type ReferenceItem = ItemDef & ({ weapon: Weapon } | { armor: Armor });

export function equipmentBases(item: ItemDef, registry: Registry): ReferenceItem[] {
  const reference = equipmentReferences[item.id];
  const ids = reference?.bases ?? (item.baseItemId ? [item.baseItemId] : []);
  const bases = (
    reference?.fit === 'Any weapon'
      ? [...registry.entries.values()].filter((entry) => entry.kind === 'item' && entry.weapon)
      : ids.map((id) => registry.entries.get(id))
  ).filter(
    (entry): entry is ReferenceItem =>
      entry?.kind === 'item' && Boolean(entry.weapon || entry.armor),
  );
  return bases.sort((left, right) => left.name.localeCompare(right.name));
}

export function equipmentProfile(item: ItemDef, registry: Registry, variantId?: string) {
  const reference = equipmentReferences[item.id];
  const bases = equipmentBases(item, registry);
  const base = bases.length === 1 ? bases[0] : bases.find(({ id }) => id === variantId);
  const weapon = item.weapon ?? base?.weapon;
  const armor = item.armor ?? base?.armor;
  return {
    reference,
    bases,
    base,
    weapon: weapon && reference?.weapon ? { ...weapon, ...reference.weapon } : weapon,
    armor: armor && {
      ...armor,
      baseAc: armor.baseAc + (reference?.armorBonus ?? 0),
      ...(reference?.ignoreArmorPenalties && { strMin: undefined, stealthDisadvantage: false }),
    },
  };
}

/** Whether the player may pick this base for the magic item. Custom items are never a base. */
export function isEligibleBase(item: ItemDef, baseId: string, registry: Registry): boolean {
  return (
    !item.weapon &&
    !item.armor &&
    equipmentReferences[item.id] !== undefined &&
    !baseId.startsWith(CUSTOM_ITEM_PREFIX) &&
    equipmentBases(item, registry).some(({ id }) => id === baseId)
  );
}

/** The bases to choose from; empty when the item has none or only one possible base. */
export function baseChoices(item: ItemDef, registry: Registry): ItemDef[] {
  if (item.weapon || item.armor || !equipmentReferences[item.id]) return [];
  const bases = equipmentBases(item, registry).filter(
    ({ id }) => !id.startsWith(CUSTOM_ITEM_PREFIX),
  );
  return bases.length > 1 ? bases : [];
}

interface OwnedItem {
  itemId: string;
  baseItemId?: string | undefined;
}

const merged = new WeakMap<ItemDef, WeakMap<ItemDef, ItemDef>>();

/**
 * The definition one owned item really uses. A magic weapon or armor gets the stats of its only
 * possible base, or of the base the player chose; without a choice it has none (D306).
 */
export function ownedItemDef(owned: OwnedItem, registry: Registry): ItemDef {
  const def = registry.get('item', owned.itemId);
  const reference = equipmentReferences[def.id];
  if (!reference || def.weapon || def.armor) return def;
  const single = reference.bases?.length === 1 ? reference.bases[0] : undefined;
  const baseId = single ?? owned.baseItemId;
  const base = baseId === undefined ? undefined : registry.entries.get(baseId);
  if (base?.kind !== 'item') return def;
  const cached = merged.get(def)?.get(base);
  if (cached) return cached;
  if (!single && !isEligibleBase(def, base.id, registry)) return def;
  const { weaponBonus, armorBonus } = reference;
  const bonuses = {
    ...def.bonuses,
    ...(base.weapon && weaponBonus && { attack: weaponBonus, damage: weaponBonus }),
    ...(base.armor && armorBonus && { ac: armorBonus }),
  };
  const weight = def.weight ?? base.weight;
  const result: ItemDef = {
    ...def,
    ...(!single && { name: `${def.name} (${base.name})` }),
    baseItemId: base.id,
    ...(weight !== undefined && { weight }),
    ...(base.weapon && { weapon: { ...base.weapon, ...reference.weapon } }),
    ...(base.armor && {
      armor: reference.ignoreArmorPenalties
        ? { category: base.armor.category, baseAc: base.armor.baseAc, stealthDisadvantage: false }
        : base.armor,
    }),
    ...(Object.keys(bonuses).length > 0 && { bonuses }),
  };
  const byBase = merged.get(def) ?? new WeakMap<ItemDef, ItemDef>();
  merged.set(def, byBase.set(base, result));
  return result;
}

/** Proficient by armor category, or because the item itself says so (Elven Chain). */
export function armorProficient(def: ItemDef, armor: readonly string[]): boolean {
  return (
    !!def.armor &&
    (armor.includes(def.armor.category) || equipmentReferences[def.id]?.proficient === true)
  );
}
