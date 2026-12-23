import { expect, it } from 'vitest';
import { registry } from './registry';

const bonuses = (key: string) => registry.get('item', `item.${key}`).bonuses;

it('gives catalogue items their always-on bonuses (M62)', () => {
  expect(bonuses('cloak-of-protection')).toEqual({ ac: 1, saves: 1 });
  expect(bonuses('belt-of-giant-strength-storm')).toEqual({ scores: { STR: { set: 29 } } });
  expect(bonuses('ioun-stone-of-agility')).toEqual({ scores: { DEX: { add: 2, max: 20 } } });
  expect(bonuses('arcane-grimoire-2')).toEqual({
    spellAttack: 2,
    spellDc: 2,
    spellClasses: ['class.wizard'],
  });
  expect(bonuses('dragon-scale-mail-blue')).toEqual({ defenses: { resistances: ['lightning'] } });
});

it('leaves conditional and activated effects to the player', () => {
  for (const key of ['boots-of-speed', 'defender', 'ioun-stone-of-mastery', 'potion-of-speed'])
    expect(bonuses(key), key).toBeUndefined();
});
