import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import { seedFile } from '../../data/seed';
import { hiddenTashaOptions, pendingChoices } from '../calc/pending-choices';
import { createCharacter } from '../creation';
import type { CharacterState } from '../calc/sheet';
import { resolveChoices } from './resolve-choices';
import { runCommand, undo } from './runner';

const meta = { eventId: 'resolve', realTime: '2026-11-08T00:00:00.000Z' };

function fighter(level: number): CharacterState {
  const campaign = structuredClone(seedFile.campaign);
  const created = createCharacter(
    {
      id: 'resolve-test',
      name: 'Tester',
      campaign,
      raceId: 'race.human',
      classId: 'class.fighter',
      backgroundId: 'background.acolyte',
      level,
      abilityBases: { STR: 15, DEX: 13, CON: 14, INT: 12, WIS: 10, CHA: 8 },
      racialChoices: [],
      hpRolls: Array.from({ length: level - 1 }, () => 6),
    },
    registry,
  );
  return { campaign, ...created };
}

const kinds = (state: CharacterState) => pendingChoices(state, registry).map((item) => item.kind);

describe('resolveChoices', () => {
  it('allocates a legacy feat once across classes and exposes the remaining class in To do', () => {
    const state = fighter(4);
    state.build.classes.push({ classId: 'class.wizard', level: 4 });
    state.build.hpEntries.push(
      ...Array.from({ length: 4 }, (_, index) => ({
        level: index + 5,
        classId: 'class.wizard',
        value: 4,
        method: 'average' as const,
      })),
    );
    state.build.featureIds.push('feature.feat.alert');
    const pending = pendingChoices(state, registry).find((item) => item.kind === 'asi')!;
    expect(pending).toMatchObject({ count: 1, classId: 'class.wizard' });
    const result = runCommand(
      resolveChoices,
      state,
      {
        classId: pending.classId,
        choices: { asi: { kind: 'abilities', increases: [{ ability: 'INT', value: 2 }] } },
      },
      registry,
      meta,
    );
    if (result.result !== 'ok') throw new Error(JSON.stringify(result));
    expect(result.next.build.abilityScores.bonuses).toContainEqual({
      source: 'ASI: Wizard 4',
      ability: 'INT',
      value: 2,
    });
    expect(kinds(result.next)).not.toContain('asi');
    const restored = undo(
      JSON.parse(JSON.stringify(result.next)),
      [JSON.parse(JSON.stringify(result.event))],
      { ...meta, eventId: 'undo' },
    );
    expect(restored).toMatchObject({ result: 'ok', next: state });
  });

  it('routes an improvement to a later class when the first class has earned none', () => {
    const state = fighter(1);
    state.build.classes.push({ classId: 'class.wizard', level: 4 });
    expect(pendingChoices(state, registry).find((item) => item.kind === 'asi')).toMatchObject({
      count: 1,
      classId: 'class.wizard',
    });
  });

  it('settles subclass, ability increase and fighting style, then clears the list', () => {
    const state = fighter(4);
    expect(kinds(state)).toEqual(expect.arrayContaining(['subclass', 'asi', 'option']));
    const result = runCommand(
      resolveChoices,
      state,
      {
        classId: 'class.fighter',
        choices: {
          subclassId: 'subclass.fighter.champion',
          asi: { kind: 'abilities', increases: [{ ability: 'STR', value: 2 }] },
          features: ['feature.fighter.fighting-style-defense'],
        },
      },
      registry,
      meta,
    );
    if (result.result !== 'ok') throw new Error(JSON.stringify(result));
    // Only the Human's extra language is still open.
    expect(kinds(result.next)).toEqual(['proficiencies']);
    expect(result.next.build.classes[0]?.subclassId).toBe('subclass.fighter.champion');
    const undone = undo(result.next, [result.event], { eventId: 'undo', realTime: meta.realTime });
    if (undone.result !== 'ok') throw new Error('undo blocked');
    expect(undone.next.build.classes[0]?.subclassId).toBeUndefined();
  });

  it('blocks picks that are not open', () => {
    const state = fighter(2);
    const blocked = (choices: object) =>
      runCommand(resolveChoices, state, { classId: 'class.fighter', choices }, registry, meta)
        .result;
    expect(blocked({ subclassId: 'subclass.fighter.champion' })).toBe('blocked');
    expect(blocked({ asi: { kind: 'abilities', increases: [{ ability: 'STR', value: 2 }] } })).toBe(
      'blocked',
    );
    expect(
      blocked({
        features: [
          'feature.fighter.fighting-style-defense',
          'feature.fighter.fighting-style-archery',
        ],
      }),
    ).toBe('blocked');
  });

  it('uses a different level for each later ability increase', () => {
    let state = fighter(8);
    for (const ability of ['STR', 'CON', 'DEX'] as const) {
      const result = runCommand(
        resolveChoices,
        state,
        {
          classId: 'class.fighter',
          choices: { asi: { kind: 'abilities', increases: [{ ability, value: 2 }] } },
        },
        registry,
        meta,
      );
      if (result.result !== 'ok') throw new Error(JSON.stringify(result));
      state = result.next;
    }
    expect(kinds(state)).not.toContain('asi');
  });
});

describe('Tasha fighting styles', () => {
  const withTasha = (state: CharacterState, on: boolean): CharacterState => ({
    ...state,
    campaign: {
      ...state.campaign,
      sources: ['PHB', 'TCE'],
      optionalRules: { ...state.campaign.optionalRules, optionalClassFeatures: on },
    },
  });
  const styles = (state: CharacterState) =>
    pendingChoices(state, registry).find((item) => item.kind === 'option')?.optionIds ?? [];
  const pick = (state: CharacterState, id: string) =>
    runCommand(
      resolveChoices,
      state,
      { classId: 'class.fighter', choices: { features: [id] } },
      registry,
      meta,
    ).result;

  it('are offered only with optional class features on, and only for the right class', () => {
    expect(styles(withTasha(fighter(1), false))).not.toContain(
      'feature.tce.fighting-style-superior-technique',
    );
    const on = styles(withTasha(fighter(1), true));
    expect(on).toEqual(
      expect.arrayContaining([
        'feature.fighter.fighting-style-defense',
        'feature.tce.fighting-style-superior-technique',
        'feature.tce.fighting-style-unarmed-fighting',
      ]),
    );
    expect(on).not.toContain('feature.tce.fighting-style-blessed-warrior');
  });

  it('can be chosen when allowed and are blocked otherwise', () => {
    expect(pick(withTasha(fighter(1), true), 'feature.tce.fighting-style-interception')).toBe('ok');
    expect(pick(withTasha(fighter(1), false), 'feature.tce.fighting-style-interception')).toBe(
      'blocked',
    );
    expect(pick(withTasha(fighter(1), true), 'feature.tce.fighting-style-blessed-warrior')).toBe(
      'blocked',
    );
  });

  it('reports hidden Tasha styles and what the campaign lacks', () => {
    const prefix = 'feature.paladin.fighting-style-';
    const off = withTasha(fighter(1), false);
    expect(hiddenTashaOptions(prefix, registry, off.campaign)).toEqual({
      ids: [
        'feature.tce.fighting-style-blessed-warrior',
        'feature.tce.fighting-style-blind-fighting',
        'feature.tce.fighting-style-interception',
      ],
      needsBook: false,
      needsRule: true,
    });
    const noBook = { ...off.campaign, sources: ['PHB' as const] };
    expect(hiddenTashaOptions(prefix, registry, noBook)).toMatchObject({
      needsBook: true,
      needsRule: true,
    });
    expect(hiddenTashaOptions(prefix, registry, withTasha(fighter(1), true).campaign)).toBe(
      undefined,
    );
    expect(hiddenTashaOptions('feature.sorcerer.metamagic-', registry, off.campaign)).toBe(
      undefined,
    );
  });
});
