import { z } from 'zod';
import { improvableScore, openAsiChoices } from '../calc/asi-choices';
import { sourceAllows } from '../calc/campaign-rules';
import {
  bonusFeatIds,
  featBonusSource,
  featGrants,
  ownedFeats,
  setBonusFeat,
  setFeatGrants,
} from '../calc/feat-records';
import { freeUseKey } from '../calc/feat-spells';
import { grantFeat } from '../calc/level-choices';
import { surplusFeatPicks } from '../calc/pending-choices';
import { computeSheet } from '../calc/sheet';
import { overridePath } from '../calc/value-overrides';
import {
  AbilitySchema,
  CharacterBuildSchema,
  refId,
  SkillSchema,
  type CharacterBuild,
  type FeatureDef,
  type LiveState,
} from '../schema';
import type { Command, CommandContext } from './runner';
import { block, hpAfterMaxChange, info, withNotes } from './shared';

const ChangeFeatPayloadSchema = z
  .strictObject({
    /** The feat to take away. With `add`, the new feat takes its place. */
    remove: refId('feature').optional(),
    add: z
      .strictObject({
        featId: refId('feature'),
        ability: AbilitySchema.optional(),
        skills: z.array(SkillSchema).optional(),
        /**
         * True: an extra feat from a race or the DM. False: it uses an ability score improvement.
         * Absent: like the feat it replaces, else false.
         */
        bonus: z.boolean().optional(),
      })
      .optional(),
  })
  .refine(({ remove, add }) => remove !== undefined || add !== undefined);

export type ChangeFeatPayload = z.infer<typeof ChangeFeatPayloadSchema>;

const same = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right);

/** Takes back the ability increase and proficiencies the feat wrote; returns a note when unsure. */
function takeBackGrants(
  build: CharacterBuild,
  feat: FeatureDef,
  ctx: CommandContext,
): string | undefined {
  const source = featBonusSource(feat);
  const raised = build.abilityScores.bonuses.find((bonus) => bonus.source === source)?.ability;
  build.abilityScores.bonuses = build.abilityScores.bonuses.filter(
    (bonus) => bonus.source !== source,
  );
  const recorded = featGrants(build, feat.id);
  const { proficiencies } = build;
  if (recorded) {
    proficiencies.saves = proficiencies.saves.filter((row) => !recorded.saves?.includes(row));
    proficiencies.skills = proficiencies.skills.filter((row) => !recorded.skills?.includes(row));
    proficiencies.armor = proficiencies.armor.filter((row) => !recorded.armor?.includes(row));
    setFeatGrants(build, feat.id, undefined);
    return undefined;
  }
  // Taken before the app recorded grants: the raised ability still tells which save it gave.
  if (feat.grants?.saveFromAbility && raised) {
    const first = ctx.registry.entries.get(build.classes[0]?.classId ?? '');
    if (first?.kind !== 'class' || !first.saves.includes(raised))
      proficiencies.saves = proficiencies.saves.filter((row) => row !== raised);
  }
  return feat.grants?.armor || feat.grants?.skills
    ? `Review the armor and skill proficiencies ${feat.name} gave; they were kept`
    : undefined;
}

/** Forgets everything stored for a feature the character no longer has. */
function forgetFeature(build: CharacterBuild, live: LiveState, id: string): void {
  build.featureIds = build.featureIds.filter((row) => row !== id);
  build.favorites = build.favorites.filter((row) => row !== id);
  const path = `${overridePath('features', id)}/`;
  build.overrides = build.overrides.filter((row) => !row.path.startsWith(path));
  if (build.featSpells) delete build.featSpells[id];
  if (build.proficiencyPicks) delete build.proficiencyPicks[id];
  setBonusFeat(build, id, false);
  delete live.featureUsesSpent[id];
  for (const key of Object.keys(live.featSpellsUsed ?? {}))
    if (key.startsWith(freeUseKey(id, ''))) delete live.featSpellsUsed![key];
}

function prepare(ctx: CommandContext, input: ChangeFeatPayload) {
  const parsed = ChangeFeatPayloadSchema.safeParse(input);
  if (!parsed.success) return { checks: [block('Feat details are invalid')] };
  const { remove, add } = parsed.data;
  const { campaign, registry } = ctx;
  const old = ownedFeats(ctx.build, registry).find(({ id }) => id === remove);
  if (remove !== undefined && !old)
    return { checks: [block('The character does not have that feat')] };

  const build = structuredClone(ctx.build);
  const live = structuredClone(ctx.live);
  const notes: string[] = [];
  const repick = old !== undefined && old.id === add?.featId;
  const oldBonus = old !== undefined && bonusFeatIds(build).includes(old.id);
  try {
    if (old) {
      const note = takeBackGrants(build, old, ctx);
      if (note) notes.push(note);
      // Picking the same feat again keeps its spells, picks and spent uses.
      if (repick) build.featureIds = build.featureIds.filter((id) => id !== old.id);
      else forgetFeature(build, live, old.id);
    }

    let added: FeatureDef | undefined;
    if (add) {
      const def = registry.entries.get(add.featId);
      if (def && !repick && (def.ruleset !== campaign.ruleset || !sourceAllows(campaign, def)))
        return { checks: [block(`${def.name} is not enabled by this campaign's sources`)] };
      const bonus = add.bonus ?? oldBonus;
      const keepsSlot = old !== undefined && !oldBonus;
      if (!bonus && !keepsSlot && openAsiChoices(build, registry).length === 0)
        return {
          checks: [
            block('No ability score improvement is open. Add it as an extra feat (race or DM)'),
          ],
        };
      const sheet = computeSheet({ ...ctx, build, live }, registry);
      const granted = grantFeat(build, add, {
        campaign,
        registry,
        score: (ability) => improvableScore(sheet.abilities, ability),
        granted: sheet.proficiencies,
      });
      if ('blocked' in granted) return { checks: [block(granted.blocked)] };
      added = granted.feat;
      setBonusFeat(build, added.id, bonus);
    }

    if (old && !repick)
      for (const id of surplusFeatPicks(build, old.id)) {
        forgetFeature(build, live, id);
        notes.push(`${registry.entries.get(id)?.name ?? id} removed with it`);
      }

    // Expertise cannot outlive the skill it rests on.
    const granted = computeSheet({ ...ctx, build, live }, registry).proficiencies.skills;
    const lost = ctx.build.proficiencies.skills.filter((skill) => !granted.includes(skill));
    build.proficiencies.expertise = build.proficiencies.expertise.filter(
      (id) => !lost.some((skill) => skill === id),
    );

    if (!CharacterBuildSchema.safeParse(build).success)
      return { checks: [block('This change would leave an invalid character')] };
    if (same(build, ctx.build)) return { checks: [block('No feat changes to save')] };
    const before = ctx.sheet.maxHp.value;
    const after = computeSheet({ ...ctx, build, live }, registry).maxHp.value;
    if (after !== before) live.hp = hpAfterMaxChange(live.hp, before, after);
    if (live.hp !== ctx.live.hp) notes.push(`HP ${ctx.live.hp} → ${live.hp}`);

    const text = !added
      ? `Removed feat: ${old!.name}`
      : !old
        ? `Added feat: ${added.name}`
        : repick
          ? `Changed feat choices: ${added.name}`
          : `Changed feat: ${old.name} to ${added.name}`;
    return { checks: notes.map(info), next: { build, live, text: withNotes(text, notes) } };
  } catch {
    return { checks: [block('This feat change could not be calculated')] };
  }
}

/**
 * Adds, replaces or removes a feat at any time, not only at level-up (D309). Owner and DM both
 * use it: a feat from a race or the DM, a wrong pick, or a retrained one.
 */
export const changeFeat: Command<ChangeFeatPayload> = {
  name: 'changeFeat',
  check: (ctx, input) => prepare(ctx, input).checks,
  apply: (draft, input, ctx) => {
    const { next } = prepare(ctx, input);
    if (!next) throw new Error('Invalid feat change reached Apply');
    // Only changed fields, so the Undo patches stay small.
    for (const key of Object.keys(next.build) as (keyof CharacterBuild)[])
      if (!same(next.build[key], ctx.build[key]))
        Object.assign(draft.build, { [key]: next.build[key] });
    if (!same(next.live.featureUsesSpent, ctx.live.featureUsesSpent))
      draft.live.featureUsesSpent = next.live.featureUsesSpent;
    if (next.live.featSpellsUsed && !same(next.live.featSpellsUsed, ctx.live.featSpellsUsed))
      draft.live.featSpellsUsed = next.live.featSpellsUsed;
    draft.live.hp = next.live.hp;
    return next.text;
  },
};
