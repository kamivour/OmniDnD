import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import { seedFile } from '../../data/seed';
import { bonusFeatIds, featGrants } from '../calc/feat-records';
import { pendingChoices } from '../calc/pending-choices';
import { computeSheet, type CharacterState } from '../calc/sheet';
import { createCharacter } from '../creation';
import { runDmEdit } from './dm-edits';
import { changeFeat, type ChangeFeatPayload } from './feats';
import { resolveChoices } from './resolve-choices';
import { runCommand, undo } from './runner';

const meta = { eventId: 'feat', realTime: '2026-12-28T00:00:00.000Z' };
const RESILIENT = 'feature.feat.resilient';
const ALERT = 'feature.feat.alert';
const TOUGH = 'feature.feat.tough';
const SKILLED = 'feature.feat.skilled';
const INITIATE = 'feature.feat.fighting-initiate';

function fighter(level: number): CharacterState {
  const campaign = structuredClone(seedFile.campaign);
  campaign.optionalRules = { ...campaign.optionalRules, feats: true };
  const created = createCharacter(
    {
      id: 'feat-test',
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

function run(state: CharacterState, payload: ChangeFeatPayload) {
  const result = runCommand(changeFeat, state, payload, registry, meta);
  if (result.result !== 'ok') throw new Error(JSON.stringify(result));
  return result;
}

const blocked = (state: CharacterState, payload: ChangeFeatPayload) => {
  const result = runCommand(changeFeat, state, payload, registry, meta);
  return result.result === 'blocked' ? result.reasons.join(' ') : result.result;
};

const waiting = (state: CharacterState, kind: string) =>
  pendingChoices(state, registry).some((row) => row.kind === kind);

describe('changeFeat', () => {
  it('uses an open improvement, and frees it when the feat is removed', () => {
    const state = fighter(4);
    const added = run(state, { add: { featId: ALERT } });
    expect(added.next.build.featureIds).toContain(ALERT);
    expect(waiting(added.next, 'asi')).toBe(false);
    expect(blocked(added.next, { add: { featId: TOUGH } })).toMatch(/extra feat/);
    const removed = run(added.next, { remove: ALERT });
    expect(removed.next).toEqual(state);
    expect(waiting(removed.next, 'asi')).toBe(true);
  });

  it('adds an extra feat without using an improvement', () => {
    const { next } = run(fighter(4), { add: { featId: ALERT, bonus: true } });
    expect(bonusFeatIds(next.build)).toEqual([ALERT]);
    expect(waiting(next, 'asi')).toBe(true);
    // A replacement stays an extra feat.
    const swapped = run(next, { remove: ALERT, add: { featId: TOUGH } }).next;
    expect(bonusFeatIds(swapped.build)).toEqual([TOUGH]);
    expect(waiting(swapped, 'asi')).toBe(true);
    expect(run(swapped, { remove: TOUGH }).next.build.choices).toEqual({});
  });

  it('changes the ability of Resilient with its save, and keeps saves the class gives', () => {
    const state = fighter(4);
    const wis = run(state, { add: { featId: RESILIENT, ability: 'WIS' } }).next;
    expect(wis.build.proficiencies.saves).toContain('WIS');
    const dex = run(wis, {
      remove: RESILIENT,
      add: { featId: RESILIENT, ability: 'DEX' },
    }).next;
    expect(dex.build.proficiencies.saves).not.toContain('WIS');
    expect(dex.build.proficiencies.saves).toContain('DEX');
    expect(
      dex.build.abilityScores.bonuses.filter(({ source }) => /Resilient/.test(source)),
    ).toEqual([{ source: 'Feat: Resilient', ability: 'DEX', value: 1 }]);
    const con = run(state, { add: { featId: RESILIENT, ability: 'CON' } }).next;
    expect(run(con, { remove: RESILIENT }).next.build.proficiencies.saves).toContain('CON');
  });

  it('takes back the save of a Resilient saved before grants were recorded', () => {
    const state = run(fighter(4), { add: { featId: RESILIENT, ability: 'WIS' } }).next;
    const legacy = structuredClone(state);
    legacy.build.choices = {};
    expect(run(legacy, { remove: RESILIENT }).next.build.proficiencies.saves).not.toContain('WIS');
  });

  it('removes picked skills with the expertise that rests on them', () => {
    const state = fighter(4);
    const { next } = run(state, {
      add: { featId: SKILLED, skills: ['arcana', 'stealth', 'nature'] },
    });
    const expert = structuredClone(next);
    expert.build.proficiencies.expertise.push('stealth', 'religion');
    const removed = run(expert, { remove: SKILLED }).next;
    expect(removed.build.proficiencies.skills).toEqual(state.build.proficiencies.skills);
    expect(removed.build.proficiencies.expertise).toEqual(['religion']);
    // Older saves have no record: nothing is guessed, the log says so.
    const legacy = structuredClone(expert);
    legacy.build.choices = {};
    const kept = run(legacy, { remove: SKILLED });
    expect(kept.next.build.proficiencies.skills).toContain('stealth');
    expect(kept.event.text).toMatch(/Review the armor and skill proficiencies/);
  });

  it('records grants from level choices too', () => {
    const result = runCommand(
      resolveChoices,
      fighter(4),
      {
        classId: 'class.fighter',
        choices: { asi: { kind: 'feat', featId: SKILLED, skills: ['arcana'] } },
      },
      registry,
      meta,
    );
    if (result.result !== 'ok') throw new Error(JSON.stringify(result));
    expect(featGrants(result.next.build, SKILLED)).toEqual({ skills: ['arcana'] });
    expect(run(result.next, { remove: SKILLED }).next.build.proficiencies.skills).not.toContain(
      'arcana',
    );
  });

  it('moves current HP with the maximum and never revives', () => {
    const state = fighter(4);
    const max = computeSheet(state, registry).maxHp.value;
    const tough = run(state, { add: { featId: TOUGH } }).next;
    expect(tough.live.hp).toBe(state.live.hp + 8);
    expect(computeSheet(tough, registry).maxHp.value).toBe(max + 8);
    expect(run(tough, { remove: TOUGH }).next.live.hp).toBe(state.live.hp);
    const down = structuredClone(state);
    down.live.hp = 0;
    expect(run(down, { add: { featId: TOUGH } }).next.live.hp).toBe(0);
  });

  it('forgets picks, uses and favorites of a removed feat, and the option it allowed', () => {
    const added = structuredClone(run(fighter(4), { add: { featId: INITIATE } }).next);
    added.build.featureIds.push(
      'feature.fighter.fighting-style-defense',
      'feature.fighter.fighting-style-dueling',
    );
    added.build.favorites.push(INITIATE);
    added.live.featureUsesSpent[INITIATE] = 1;
    const swapped = run(added, { remove: INITIATE, add: { featId: ALERT } });
    const { build, live } = swapped.next;
    expect(build.favorites).not.toContain(INITIATE);
    expect(live.featureUsesSpent).not.toHaveProperty(INITIATE);
    // The Fighter still knows one style; the newest pick came from the feat.
    expect(build.featureIds).toContain('feature.fighter.fighting-style-defense');
    expect(build.featureIds).not.toContain('feature.fighter.fighting-style-dueling');
    expect(swapped.event.text).toMatch(/Dueling removed with it/);
    expect(waiting(swapped.next, 'asi')).toBe(false);
  });

  it('blocks what cannot be right and allows removal with feats off', () => {
    const state = run(fighter(4), { add: { featId: ALERT } }).next;
    expect(blocked(state, {})).toMatch(/invalid/);
    expect(blocked(state, { remove: TOUGH })).toMatch(/does not have/);
    expect(blocked(state, { add: { featId: ALERT, bonus: true } })).toMatch(/already have/);
    expect(blocked(state, { remove: ALERT, add: { featId: ALERT } })).toMatch(/No feat changes/);
    expect(blocked(state, { add: { featId: RESILIENT, bonus: true } })).toMatch(/Choose which/);
    const strong = structuredClone(state);
    strong.build.abilityScores.base.STR = 19;
    expect(blocked(strong, { add: { featId: RESILIENT, ability: 'STR', bonus: true } })).toMatch(
      /above 20/,
    );
    const off = structuredClone(state);
    off.campaign.optionalRules = { ...off.campaign.optionalRules, feats: false };
    expect(blocked(off, { add: { featId: TOUGH, bonus: true } })).toMatch(/Feats are off/);
    expect(run(off, { remove: ALERT }).next.build.featureIds).not.toContain(ALERT);
  });

  it('undoes a change and replays a DM change on the owner side', () => {
    const state = run(fighter(4), { add: { featId: TOUGH } }).next;
    const payload = { remove: TOUGH, add: { featId: RESILIENT, ability: 'WIS' } } as const;
    const changed = run(state, payload);
    expect(undo(changed.next, [changed.event], { ...meta, eventId: 'undo' })).toMatchObject({
      result: 'ok',
      next: state,
    });
    const edit = runDmEdit(
      state,
      {
        id: 'dm-1',
        command: 'changeFeat',
        payload: JSON.parse(JSON.stringify(payload)),
        force: false,
        realTime: meta.realTime,
        dm: { byId: 'dm-user', by: 'Dana', groupId: 'g1', note: '' },
      },
      registry,
    );
    expect(edit.result === 'ok' && edit.next).toEqual(changed.next);
  });
});
