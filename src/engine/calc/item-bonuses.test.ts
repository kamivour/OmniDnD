import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import { adjustItemQuantity, equipItem, setItemAttunement } from '../commands/items';
import { freshState, Session } from '../commands/test-utils';
import { ItemBonusesSchema, type ItemBonuses, type ItemDef } from '../schema';
import { characterDefenseSources } from './damage';
import { earnedScore } from './item-bonuses';
import { computeSheet, type CharacterState } from './sheet';
import { sheetBreakdowns } from './sheet-breakdowns';

/** A made-up item. Its bonuses are the subject, so the catalogue is not needed. */
function gear(key: string, bonuses: ItemBonuses, extra: Partial<ItemDef> = {}): ItemDef {
  return {
    kind: 'item',
    id: `item.custom.${key}`,
    name: key,
    ruleset: '5e-2014',
    source: 'HB',
    srd: false,
    category: 'magic',
    bonuses,
    ...extra,
  };
}

const stats = (itemId: string) => {
  const { category, weapon, armor } = registry.get('item', itemId);
  return { category, ...(weapon && { weapon }), ...(armor && { armor }), baseItemId: itemId };
};

/** The Fool (leather armor, AC 13) wearing the given items, all equipped and attuned. */
function wearing(items: ItemDef[], keep = true): CharacterState {
  const state = structuredClone(freshState);
  if (!keep) for (const item of Object.values(state.live.items)) item.equipped = false;
  state.build.customItems = items;
  for (const [index, item] of items.entries()) {
    const instanceId = `worn-${index}`;
    state.build.items.push({ instanceId, itemId: item.id });
    state.live.items[instanceId] = { qty: 1, equipped: true, attuned: true };
  }
  return state;
}
const sheetOf = (state: CharacterState) => computeSheet(state, registry);
const plain = sheetOf(freshState);

describe('when item bonuses count (D305)', () => {
  const cloak = gear('cloak', { ac: 1, saves: 1 }, { attunement: true });

  it('needs the item present, equipped and attuned', () => {
    const state = wearing([cloak]);
    expect(sheetOf(state).ac.value).toBe(plain.ac.value + 1);
    expect(sheetOf(state).ac.parts).toContainEqual({ label: 'cloak', value: 1 });
    for (const change of [{ qty: 0 }, { equipped: false }, { attuned: false }]) {
      const off = structuredClone(state);
      Object.assign(off.live.items['worn-0']!, change);
      expect(sheetOf(off).ac.value).toBe(plain.ac.value);
      expect(sheetOf(off).saves).toEqual(plain.saves);
    }
  });

  it('counts two copies once and different items together (D307)', () => {
    const ring = gear('ring', { ac: 1 });
    const state = wearing([ring, cloak]);
    state.build.items.push({ instanceId: 'copy', itemId: ring.id });
    state.live.items.copy = { qty: 1, equipped: true, attuned: true };
    expect(sheetOf(state).ac.value).toBe(plain.ac.value + 2);
  });

  it('keeps a manual override', () => {
    const state = wearing([cloak]);
    state.build.overrides = [{ path: '/ac', value: 15, note: 'DM ruling' }];
    expect(sheetOf(state).ac.value).toBe(15);
  });
});

describe('sheet values', () => {
  it('adds to saves, checks, skills and initiative', () => {
    const sheet = sheetOf(wearing([gear('luck', { saves: 1, checks: 1 })]));
    expect(sheet.saves.DEX.value).toBe(plain.saves.DEX.value + 1);
    expect(sheet.skills.stealth.value).toBe(plain.skills.stealth.value + 1);
    expect(sheet.initiative.value).toBe(plain.initiative.value + 1);
  });

  it('adds to spell DC and spell attack, only for the named classes', () => {
    const cast = (bonuses: ItemBonuses) => sheetOf(wearing([gear('focus', bonuses)])).spellcasting;
    const before = plain.spellcasting[0]!;
    const drum = cast({ spellDc: 2, spellAttack: 1, spellClasses: ['class.bard'] })[0]!;
    expect(drum.saveDc.value).toBe(before.saveDc.value + 2);
    expect(drum.attack.value).toBe(before.attack.value + 1);
    const grimoire = cast({ spellDc: 2, spellClasses: ['class.wizard'] })[0]!;
    expect(grimoire.saveDc.value).toBe(before.saveDc.value);
  });

  it('lists damage defenses', () => {
    const state = wearing([gear('warm-ring', { defenses: { resistances: ['cold'] } })]);
    expect(characterDefenseSources(state, sheetOf(state), registry)).toContainEqual({
      name: 'warm-ring',
      defenses: { resistances: ['cold'] },
    });
  });
});

describe('armor class', () => {
  const bracers = gear('bracers', { ac: 2, acUnarmored: true });

  it('adds armor and shield bonuses only for the pieces worn', () => {
    const suit = gear('suit', { ac: 1 }, stats('item.leather-armor'));
    const shield = gear('shield', { ac: 2 }, stats('item.shield'));
    expect(sheetOf(wearing([suit, shield], false)).ac.value).toBe(13 + 1 + 2 + 2);
    // The Fool's own leather armor comes first, so the second suit gives nothing.
    expect(sheetOf(wearing([suit])).ac.value).toBe(plain.ac.value);
  });

  it('gives an unarmored-only bonus without armor or shield', () => {
    expect(sheetOf(wearing([bracers])).ac.value).toBe(13);
    expect(sheetOf(wearing([bracers], false)).ac.value).toBe(10 + 2 + 2);
    const shield = gear('shield', { ac: 1 }, stats('item.shield'));
    expect(sheetOf(wearing([bracers, shield], false)).ac.value).toBe(10 + 2 + 2 + 1);
  });

  it('uses the best formula without armor, and a shield adds to it', () => {
    const robe = gear('robe', { unarmored: { base: 15 } });
    const flat = gear('tattoo', { unarmored: { base: 18, maxDex: 0 } });
    expect(sheetOf(wearing([robe], false)).ac.value).toBe(17);
    expect(sheetOf(wearing([robe, flat], false)).ac.value).toBe(18);
    expect(sheetOf(wearing([robe])).ac.value).toBe(13);
    const shield = gear('shield', {}, stats('item.shield'));
    expect(sheetOf(wearing([robe, shield], false)).ac.value).toBe(19);
  });
});

describe('ability scores', () => {
  const belt = gear('belt', { scores: { STR: { set: 21 } } });

  it('raises a score to a fixed number and never lowers it', () => {
    const sheet = sheetOf(wearing([belt]));
    expect(sheet.abilities.STR).toMatchObject({ score: { value: 21 }, mod: 5, itemBonus: 10 });
    expect(sheet.saves.STR.value).toBe(5);
    expect(sheet.carryingCapacity).toBe(21 * 15);
    expect(earnedScore(sheet.abilities, 'STR')).toBe(11);
    const low = sheetOf(wearing([gear('cap', { scores: { CHA: { set: 19 } } })]));
    expect(low.abilities.CHA.score.value).toBe(20);
    expect(low.abilities.CHA.itemBonus).toBeUndefined();
  });

  it('adds up to a maximum, and uses the highest fixed score', () => {
    const stone = gear('stone', { scores: { DEX: { add: 2, max: 16 }, CHA: { add: 2, max: 20 } } });
    const giant = gear('giant', { scores: { STR: { set: 25 } } });
    const sheet = sheetOf(wearing([stone, belt, giant]));
    expect(sheet.abilities.DEX.score.value).toBe(16);
    expect(sheet.abilities.CHA.score.value).toBe(20);
    expect(sheet.abilities.STR.score.value).toBe(25);
  });
});

describe('speed', () => {
  it('adds feet and applies a minimum that ignores heavy armor', () => {
    expect(sheetOf(wearing([gear('shoes', { speed: 10 })])).speed.value).toBe(40);
    const plate = gear('plate', {}, stats('item.plate-armor'));
    const boots = gear('boots', { minimumSpeed: 30 });
    expect(sheetOf(wearing([plate], false)).speed.value).toBe(20);
    expect(sheetOf(wearing([plate, boots], false)).speed.value).toBe(30);
  });
});

describe('weapon attacks', () => {
  const blade = gear(
    'blade',
    { attack: 1, damage: 1 },
    { ...stats('item.dagger'), attunement: true },
  );
  const attack = (state: CharacterState, instanceId = 'worn-0') =>
    sheetOf(state).attacks.find((entry) => entry.instanceId === instanceId)!;

  it('adds a weapon bonus to that weapon only, and explains the damage', () => {
    const state = wearing([blade, gear('dagger', {}, stats('item.dagger'))]);
    const [magic, normal] = [attack(state), attack(state, 'worn-1')];
    expect(magic.toHit.value).toBe(normal.toHit.value + 1);
    expect(magic.damage!.bonus).toBe(normal.damage!.bonus + 1);
    const explained = sheetBreakdowns(state, sheetOf(state), registry).attacks.find(
      (entry) => entry.instanceId === 'worn-0',
    )!.damageBonus!;
    expect(explained.value).toBe(magic.damage!.bonus);
    expect(explained.parts).toContainEqual({ label: 'blade (magic bonus)', value: 1 });
  });

  it('still attacks without the bonus while not attuned', () => {
    const state = wearing([blade]);
    const on = attack(state).toHit.value;
    state.live.items['worn-0']!.attuned = false;
    expect(attack(state).toHit.value).toBe(on - 1);
  });

  it("adds another item's bonus to the weapons it names", () => {
    const bracers = gear('archer', { damage: 2, weaponIds: ['item.longbow'] });
    const bow = gear('bow', {}, stats('item.longbow'));
    const knife = gear('knife', {}, stats('item.dagger'));
    const [withIt, without] = [wearing([bow, knife, bracers]), wearing([bow, knife])];
    expect(attack(withIt).damage!.bonus).toBe(attack(without).damage!.bonus + 2);
    expect(attack(withIt, 'worn-1').damage!.bonus).toBe(attack(without, 'worn-1').damage!.bonus);
  });
});

describe('current HP after losing a CON item', () => {
  const amulet = gear('amulet', { scores: { CON: { set: 19 } } }, { attunement: true });
  const start = () => {
    const state = wearing([amulet]);
    const max = sheetOf(state).maxHp.value;
    expect(max).toBe(plain.maxHp.value + 3 * freshState.build.classes[0]!.level);
    return new Session({ ...state, live: { ...state.live, hp: max } });
  };
  const instanceId = 'worn-0';

  it.each([
    ['unequip', (s: Session) => s.run(equipItem, { instanceId, equipped: false })],
    ['end attunement', (s: Session) => s.run(setItemAttunement, { instanceId, attuned: false })],
    ['no quantity', (s: Session) => s.run(adjustItemQuantity, { instanceId, quantity: 0 })],
  ])('%s lowers it to the new maximum, and undo restores it', (_, act) => {
    const session = start();
    const before = session.live.hp;
    expect(act(session)).toContain(`HP ${before} → ${plain.maxHp.value} (max HP changed)`);
    expect(session.live.hp).toBe(plain.maxHp.value);
    session.undo();
    expect(session.live.hp).toBe(before);
  });

  it('never raises current HP', () => {
    const session = start();
    session.run(equipItem, { instanceId, equipped: false });
    session.run(equipItem, { instanceId, equipped: true });
    expect(session.live.hp).toBe(plain.maxHp.value);
  });
});

it('checks bonus data', () => {
  for (const bad of [
    { ac: 0 },
    { ac: 11 },
    { acUnarmored: true },
    { scores: { STR: { set: 31 } } },
  ])
    expect(ItemBonusesSchema.safeParse(bad).success).toBe(false);
});
