import { z } from 'zod';
import type { Registry } from '../registry';
import { SkillSchema, type CharacterBuild, type FeatureDef } from '../schema';
import { ABILITIES } from './abilities';

/**
 * What the app remembers about a feat beyond its id. It lives in the free-form `build.choices`
 * record, so apps from before feats could be edited still read the character.
 */
const BONUS_FEATS = 'bonusFeats';
const FEAT_GRANTS = 'featGrants';

type Choices = Pick<CharacterBuild, 'choices'>;

const FeatGrantsSchema = z.object({
  saves: z.array(z.enum(ABILITIES)).optional(),
  skills: z.array(SkillSchema).optional(),
  armor: z.array(z.string()).optional(),
});

/** Proficiencies a feat wrote into the build, so removing the feat can take them back. */
export type FeatGrants = z.infer<typeof FeatGrantsSchema>;

export const featBonusSource = (feat: Pick<FeatureDef, 'name'>) => `Feat: ${feat.name}`;

export function ownedFeats(
  build: Pick<CharacterBuild, 'featureIds'>,
  registry: Registry,
): FeatureDef[] {
  return [...new Set(build.featureIds)].flatMap((id) => {
    const row = registry.entries.get(id);
    return row?.kind === 'feature' && row.origin === 'feat' ? [row] : [];
  });
}

/** Feats from a race or the DM. They do not use up an ability score improvement. */
export function bonusFeatIds({ choices }: Choices): string[] {
  return z.array(z.string()).safeParse(choices[BONUS_FEATS]).data ?? [];
}

export function setBonusFeat(build: Choices, featId: string, bonus: boolean): void {
  const ids = bonusFeatIds(build).filter((id) => id !== featId);
  if (bonus) ids.push(featId);
  if (ids.length) build.choices[BONUS_FEATS] = ids;
  else delete build.choices[BONUS_FEATS];
}

/** Undefined for feats saved before the app recorded their proficiencies. */
export function featGrants({ choices }: Choices, featId: string): FeatGrants | undefined {
  const all = z.record(z.string(), z.unknown()).safeParse(choices[FEAT_GRANTS]).data;
  return FeatGrantsSchema.safeParse(all?.[featId]).data;
}

export function setFeatGrants(build: Choices, featId: string, grants: FeatGrants | undefined) {
  const all = {
    ...z.record(z.string(), z.unknown()).safeParse(build.choices[FEAT_GRANTS]).data,
  };
  if (grants) all[featId] = grants;
  else delete all[featId];
  if (Object.keys(all).length) build.choices[FEAT_GRANTS] = all;
  else delete build.choices[FEAT_GRANTS];
}
