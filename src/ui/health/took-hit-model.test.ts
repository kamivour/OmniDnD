import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import { computeSheet } from '../../engine/calc/sheet';
import { castSpell } from '../../engine/commands';
import { freshState, Session, withLive } from '../../engine/commands/test-utils';
import {
  defenseText,
  hitPreview,
  lineText,
  outcomeText,
  rowParts,
  spellNamed,
  spellNames,
} from './took-hit-model';

const ward = {
  id: 'effect.ward',
  name: 'Ward',
  concentration: false,
  conditions: [],
  modifiers: [],
  defenses: { resistances: ['fire' as const] },
};

describe('took a hit', () => {
  it('keeps whole positive amounts only', () => {
    expect(
      rowParts([
        { key: 0, amount: '7', type: 'fire' },
        { key: 1, amount: '', type: '' },
        { key: 2, amount: '2.5', type: '' },
        { key: 3, amount: '0', type: 'cold' },
        { key: 4, amount: ' 3 ', type: '' },
      ]),
    ).toEqual([{ amount: 7, type: 'fire' }, { amount: 3 }]);
  });

  it('previews defenses, temp HP, HP and the concentration DC', () => {
    const session = new Session(withLive(freshState, { tempHp: 2, effects: [ward] }));
    session.run(castSpell, { spellId: 'spell.faerie-fire', slotLevel: 1 });
    const preview = hitPreview(
      session.state,
      computeSheet(session.state, registry),
      registry,
      [
        { amount: 9, type: 'fire' },
        { amount: 4, type: 'slashing' },
      ],
      [],
      false,
    );
    expect(preview.hit.lines.map(lineText)).toEqual(['9 fire → 4 (halved)', '4 slashing']);
    expect(defenseText(preview.hit.lines[0]!)).toBe('fire resistance (Ward)');
    expect(preview.outcome).toMatchObject({ absorbed: 2, hpBefore: 19, hp: 13 });
    expect(preview.concentration).toEqual({ spell: 'Faerie Fire', dc: 10 });
  });

  it('keeps the defense label when the table rules it out', () => {
    const state = withLive(freshState, { effects: [ward] });
    const preview = hitPreview(
      state,
      computeSheet(state, registry),
      registry,
      [{ amount: 9, type: 'fire' }],
      ['fire'],
      false,
    );
    expect(lineText(preview.hit.lines[0]!)).toBe('9 fire');
    expect(defenseText(preview.hit.lines[0]!)).toBe('fire resistance (Ward)');
  });

  it('links a source that names a spell exactly', () => {
    expect(spellNamed(registry, '  fire bolt ')).toBe('spell.fire-bolt');
    expect(spellNamed(registry, 'Fire beetle')).toBeUndefined();
    expect(spellNames(registry)).toContain('Fire Bolt');
  });

  it('describes the 0 HP results', () => {
    const base = { absorbed: 0, tempHp: 0, hpBefore: 0, hp: 0, failures: 0 };
    expect(
      outcomeText({ ...base, result: 'failures', failures: 2, resetsStable: false, dead: true }),
    ).toBe('2 death save failures. That is your third: you die.');
    expect(outcomeText({ ...base, result: 'down', resetsStable: false, dead: false })).toBe(
      'Drops to 0 HP and falls unconscious.',
    );
    expect(outcomeText({ ...base, result: 'hurt', resetsStable: false, dead: false })).toBe(
      undefined,
    );
  });
});
