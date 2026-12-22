import { z } from 'zod';
import { ABILITIES } from '../calc/abilities';
import { sourceConflicts, sourcesRemoved } from '../calc/campaign-rules';
import { POINT_BUY_COSTS, STANDARD_ARRAY } from '../creation';
import { CampaignSchema, type Campaign, type CharacterBuild } from '../schema';
import type { ManagementCommand } from './management';

/** Campaign settings; sources, book parts and optional rules are optional so older callers keep them. */
export type CampaignChanges = Pick<
  Campaign,
  'name' | 'leveling' | 'hpMethod' | 'hpLevelFloor' | 'abilityMethod'
> &
  Partial<Pick<Campaign, 'sources' | 'sourceParts' | 'optionalRules' | 'role'>>;

const CampaignChangesSchema = CampaignSchema.pick({
  name: true,
  leveling: true,
  hpMethod: true,
  hpLevelFloor: true,
  abilityMethod: true,
}).extend({
  name: z.string().trim().min(1),
  sources: CampaignSchema.shape.sources
    .refine((sources) => sources.includes('PHB'), "The Player's Handbook stays enabled")
    .optional(),
  sourceParts: CampaignSchema.shape.sourceParts,
  optionalRules: CampaignSchema.shape.optionalRules.optional(),
  role: CampaignSchema.shape.role,
});

const UpdateCampaignSchema = z.strictObject({
  campaignId: z.string().min(1),
  changes: CampaignChangesSchema,
});

/** Change future character choices without rewriting previously entered choices or play. */
export const updateCampaign: ManagementCommand<{
  campaignId: string;
  changes: CampaignChanges;
}> = {
  name: 'updateCampaign',
  check: (ctx, payload) => {
    const parsed = UpdateCampaignSchema.safeParse(payload);
    if (!parsed.success) return [{ level: 'block', reason: 'Campaign settings are invalid' }];
    if (!Object.hasOwn(ctx.campaigns, parsed.data.campaignId))
      return [{ level: 'block', reason: 'Campaign does not exist' }];
    const { campaignId, changes } = parsed.data;
    if (!changes.sources && !changes.sourceParts && !changes.optionalRules) return [];
    const current = ctx.campaigns[campaignId]!;
    const campaign = {
      sources: changes.sources ?? current.sources,
      sourceParts:
        changes.sources || changes.sourceParts ? changes.sourceParts : current.sourceParts,
      optionalRules: changes.optionalRules ?? current.optionalRules,
    };
    // Books and their parts are set up once; later the table can only add more (D202).
    const removed = sourcesRemoved(current, campaign);
    if (removed.length > 0)
      return [
        {
          level: 'block',
          reason: `Books and parts can only be added, not turned off: ${removed.join(', ')}`,
        },
      ];
    // Choices an optional rule no longer allows stay on the character; the player decides what to replace.
    return Object.values(ctx.characters).flatMap(({ build, live }) => {
      if (build.campaignId !== campaignId) return [];
      const before = new Set(sourceConflicts(current, build, ctx.registry, live));
      const added = sourceConflicts(campaign, build, ctx.registry, live).filter(
        (note) => !before.has(note),
      );
      return added.length > 0
        ? [{ level: 'warn' as const, reason: `${build.name} keeps ${added.join(', ')}` }]
        : [];
    });
  },
  apply: (draft, payload, ctx) => {
    const { campaignId, changes } = UpdateCampaignSchema.parse(payload);
    const current = ctx.campaigns[campaignId]!;
    if (changes.hpLevelFloor !== current.hpLevelFloor) {
      for (const { build } of Object.values(draft.characters)) {
        if (build.campaignId !== campaignId) continue;
        // Legacy entries inherit their old campaign floor. Lock that interpretation
        // before changing it, keeping both the raw value and the recorded method.
        for (const entry of build.hpEntries) entry.floor ??= current.hpLevelFloor;
      }
    }
    const next = { ...current, ...changes };
    // Sending sources without parts means every part of those books.
    if (changes.sources && !changes.sourceParts) delete next.sourceParts;
    if (!next.sourceParts) delete next.sourceParts;
    draft.campaigns[campaignId] = next;
    return `Update campaign: ${changes.name}`;
  },
};

/** Information for settings previews: old choices remain valid, retained character data. */
export function campaignMethodConflicts(campaign: Campaign, build: CharacterBuild): string[] {
  const notes: string[] = [];
  for (const entry of build.hpEntries) {
    if (entry.level === 1 || entry.method === campaign.hpMethod) continue;
    notes.push(
      `Level ${entry.level} HP retains its ${entry.method} value (${entry.value}); campaign uses ${campaign.hpMethod} HP.`,
    );
  }

  const bases = ABILITIES.map((ability) => build.abilityScores.base[ability]);
  if (
    campaign.abilityMethod === 'standard-array' &&
    [...bases].sort((a, b) => b - a).some((score, index) => score !== STANDARD_ARRAY[index])
  ) {
    notes.push(
      `Base ability scores do not match the standard array (${STANDARD_ARRAY.join(', ')}); existing scores are retained.`,
    );
  }
  if (campaign.abilityMethod === 'point-buy') {
    const outside = ABILITIES.filter((ability) => {
      const score = build.abilityScores.base[ability];
      return score < 8 || score > 15;
    });
    if (outside.length > 0) {
      notes.push(
        `Base scores outside point-buy bounds (8–15): ${outside.map((ability) => `${ability} ${build.abilityScores.base[ability]}`).join(', ')}. Existing scores are retained.`,
      );
    } else {
      const cost = bases.reduce((total, score) => total + POINT_BUY_COSTS[score]!, 0);
      if (cost > 27)
        notes.push(
          `Base ability scores cost ${cost} point-buy points (budget 27); existing scores are retained.`,
        );
    }
  }
  if (campaign.leveling === 'xp' && build.xp === undefined) notes.push('XP is not tracked yet');
  return notes;
}
