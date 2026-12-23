import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import { addInventoryItem, chooseItemBase } from '../commands/inventory';
import { equipItem } from '../commands/items';
import { freshState, Session } from '../commands/test-utils';
import { baseChoices, equipmentReferences, isEligibleBase, ownedItemDef } from './magic-equipment';
import { armorEquipmentNotes } from './equipment';
import { inventoryWeight } from './inventory-weight';
import { computeSheet, type CharacterState } from './sheet';
import { sheetBreakdowns } from './sheet-breakdowns';

const item = (id: string) => registry.get('item', id);

/** The Fool wearing only the given catalogue items, all equipped and attuned. */
function wearing(...items: { itemId: string; baseItemId?: string }[]): CharacterState {
  const state = structuredClone(freshState);
  for (const live of Object.values(state.live.items)) live.equipped = false;
  for (const [index, owned] of items.entries()) {
    state.build.items.push({ instanceId: `worn-${index}`, ...owned });
    state.live.items[`worn-${index}`] = { qty: 1, equipped: true, attuned: true };
  }
  return state;
}
const sheetOf = (state: CharacterState) => computeSheet(state, registry);
const attackOf = (state: CharacterState) =>
  sheetOf(state).attacks.find(({ instanceId }) => instanceId === 'worn-0');

describe('base weapon or armor of a magic item (D306)', () => {
  it('resolves every single-base item to complete stats', () => {
    for (const [id, reference] of Object.entries(equipmentReferences)) {
      if (reference?.bases?.length !== 1) continue;
      const def = ownedItemDef({ itemId: id }, registry);
      expect(def.weapon ?? def.armor, id).toBeDefined();
      expect(def.baseItemId, id).toBe(reference.bases[0]);
      expect(def.name, id).toBe(item(id).name);
      expect(baseChoices(item(id), registry), id).toEqual([]);
    }
  });

  it('never guesses between several bases', () => {
    const state = wearing({ itemId: 'item.weapon-1' }, { itemId: 'item.armor-1' });
    expect(attackOf(state)).toBeUndefined();
    expect(sheetOf(state).ac.value).toBe(sheetOf(wearing()).ac.value);
    expect(baseChoices(item('item.weapon-1'), registry).map(({ id }) => id)).toContain(
      'item.longsword',
    );
  });

  it('uses the chosen weapon with the plus once', () => {
    const plain = attackOf(wearing({ itemId: 'item.rapier' }))!;
    const magic = wearing({ itemId: 'item.weapon-2', baseItemId: 'item.rapier' });
    const attack = attackOf(magic)!;
    expect(attack.name).toMatch(/\(Rapier\)$/);
    expect(attack.proficient).toBe(plain.proficient);
    expect(attack.toHit.value).toBe(plain.toHit.value + 2);
    expect(attack.damage).toEqual({ ...plain.damage, bonus: plain.damage!.bonus + 2 });
    expect(() => sheetBreakdowns(magic, sheetOf(magic), registry)).not.toThrow();
  });

  it('ignores a recorded base that does not fit', () => {
    expect(
      ownedItemDef({ itemId: 'item.vorpal-sword', baseItemId: 'item.club' }, registry),
    ).toEqual(item('item.vorpal-sword'));
    expect(isEligibleBase(item('item.vorpal-sword'), 'item.club', registry)).toBe(false);
  });

  it('adds the armor plus to the suit and drops mithral penalties', () => {
    const chain = sheetOf(wearing({ itemId: 'item.chain-shirt' })).ac.value;
    const elven = wearing({ itemId: 'item.elven-chain' });
    expect(sheetOf(elven).ac.value).toBe(chain + 1);
    expect(armorEquipmentNotes(elven, registry).join()).not.toMatch(/No proficiency/);
    expect(
      ownedItemDef({ itemId: 'item.mithral-armor', baseItemId: 'item.plate-armor' }, registry)
        .armor,
    ).toEqual({ category: 'heavy', baseAc: 18, stealthDisadvantage: false });
  });

  it('keeps a staff’s other bonuses next to its quarterstaff attack', () => {
    const def = ownedItemDef({ itemId: 'item.staff-of-power' }, registry);
    expect(def.bonuses).toEqual({ ac: 2, saves: 2, spellAttack: 2, attack: 2, damage: 2 });
    expect(def.weapon).toEqual(item('item.quarterstaff').weapon);
  });

  it('weighs as much as its base when the entry has no weight', () => {
    const known = (state: CharacterState) =>
      inventoryWeight(state, registry, sheetOf(state).carryingCapacity).unknown.some(
        ({ instanceId }) => instanceId === 'worn-0',
      );
    expect(known(wearing({ itemId: 'item.weapon-1' }))).toBe(true);
    expect(known(wearing({ itemId: 'item.weapon-1', baseItemId: 'item.dagger' }))).toBe(false);
  });
});

describe('choosing the base', () => {
  it('is a logged, undoable command that rejects a wrong base', () => {
    const session = new Session();
    session.run(addInventoryItem, { instanceId: 'axe', itemId: 'item.berserker-axe', quantity: 1 });
    session.run(equipItem, { instanceId: 'axe', equipped: true });
    const has = () => session.sheet.attacks.some(({ instanceId }) => instanceId === 'axe');
    expect(has()).toBe(false);
    session.run(chooseItemBase, { instanceId: 'axe', baseItemId: 'item.greataxe' });
    expect(has()).toBe(true);
    session.run(chooseItemBase, { instanceId: 'axe', baseItemId: null });
    expect(has()).toBe(false);
    expect(() =>
      session.run(chooseItemBase, { instanceId: 'axe', baseItemId: 'item.longsword' }),
    ).toThrow();
  });

  it('can be set while adding the item', () => {
    const session = new Session();
    session.run(addInventoryItem, {
      instanceId: 'sword',
      itemId: 'item.weapon-1',
      baseItemId: 'item.longsword',
      quantity: 1,
    });
    expect(session.state.build.items.at(-1)).toMatchObject({ baseItemId: 'item.longsword' });
    expect(() =>
      session.run(addInventoryItem, {
        instanceId: 'other',
        itemId: 'item.cloak-of-protection',
        baseItemId: 'item.longsword',
        quantity: 1,
      }),
    ).toThrow();
  });
});
