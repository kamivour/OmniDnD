import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import { ItemBonusesSchema, type ItemBonuses } from '../../engine/schema';
import { bonusRows, buildItemBonuses, itemBonusTexts, newBonusRow } from './item-bonus-model';

describe('custom item bonuses', () => {
  it('keeps every catalogue bonus when it is loaded and saved again', () => {
    let checked = 0;
    for (const entry of registry.entries.values()) {
      if (entry.kind !== 'item' || !entry.bonuses) continue;
      const result = buildItemBonuses(bonusRows(entry.bonuses), entry.bonuses);
      expect(result.errors, entry.id).toEqual([]);
      expect(result.bonuses, entry.id).toEqual(entry.bonuses);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(50);
  });

  it('builds bonuses that the schema accepts', () => {
    const { bonuses, errors } = buildItemBonuses([
      { ...newBonusRow('ac'), value: '+1' },
      { ...newBonusRow('speed'), value: '-10' },
      { ...newBonusRow('scoreAdd'), ability: 'CON', value: '2' },
      { ...newBonusRow('scoreSet'), ability: 'STR', value: '21' },
      { ...newBonusRow('resistances'), damageType: 'cold' },
      { ...newBonusRow('resistances'), damageType: 'fire' },
    ]);
    expect(errors).toEqual([]);
    expect(ItemBonusesSchema.parse(bonuses)).toEqual({
      ac: 1,
      speed: -10,
      scores: { CON: { add: 2, max: 20 }, STR: { set: 21 } },
      defenses: { resistances: ['cold', 'fire'] },
    });
  });

  it('reports blank, zero, too large and repeated bonuses', () => {
    const row = (value: string) => ({ ...newBonusRow('saves'), value });
    for (const value of ['', '0', '1.5', '11', 'x'])
      expect(buildItemBonuses([row(value)]).errors).toEqual([
        'Saving throws: enter a whole number from -10 to 10, not 0.',
      ]);
    expect(buildItemBonuses([row('1'), row('2')]).errors).toEqual([
      'Saving throws is listed twice.',
    ]);
    expect(buildItemBonuses([])).toEqual({ errors: [] });
  });

  it('drops a limit together with the bonus it limits', () => {
    const saved = { damage: 2, weaponIds: ['item.longbow'], ac: 1, acUnarmored: true as const };
    expect(buildItemBonuses([{ ...newBonusRow('ac'), value: '1' }], saved).bonuses).toEqual({
      ac: 1,
      acUnarmored: true,
    });
  });
});

describe('itemBonusTexts', () => {
  const texts = (bonuses: ItemBonuses) => itemBonusTexts({ bonuses }, registry);

  it('says something for every catalogue item with bonuses', () => {
    for (const entry of registry.entries.values()) {
      if (entry.kind !== 'item' || !entry.bonuses) continue;
      const lines = itemBonusTexts(entry, registry);
      expect(lines.length, entry.id).toBeGreaterThan(0);
      expect(lines.join(), entry.id).not.toMatch(/undefined|NaN|\[object/);
    }
  });

  it('joins equal attack and damage bonuses and keeps different ones apart', () => {
    expect(texts({ attack: 1, damage: 1 })).toEqual(['+1 attack and damage']);
    expect(texts({ attack: 1, damage: 2 })).toEqual(['+1 attack', '+2 damage']);
    expect(texts({ spellDc: 2 })).toEqual(['+2 spell save DC']);
  });

  it('writes the limits of AC, score and defense bonuses', () => {
    expect(
      texts({
        ac: -1,
        acUnarmored: true,
        scores: { STR: { set: 19 }, CON: { add: 2, max: 20 } },
        defenses: { resistances: ['fire', 'cold'] },
      }),
    ).toEqual([
      '−1 AC without armor or shield',
      'STR 19 if lower',
      '+2 CON (up to 20)',
      'Resistance to fire, cold',
    ]);
  });
});
