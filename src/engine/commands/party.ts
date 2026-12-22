import { z } from 'zod';
import { sourceConflicts } from '../calc/campaign-rules';
import type { Campaign, CharacterBuild, LiveState } from '../schema';
import { duplicateCharacter, type ManagementCommand, type ManagementContext } from './management';

/** Warns about choices the destination campaign's books or optional rules do not allow. */
function bookWarnings(
  ctx: ManagementContext,
  { build, live }: { build: CharacterBuild; live: LiveState },
  target: Campaign,
) {
  const missing = sourceConflicts(target, build, ctx.registry, live);
  return missing.length
    ? [
        {
          level: 'warn' as const,
          reason: `${target.name} does not allow: ${missing.join(', ')}. These choices stay on the character until you replace them.`,
        },
      ]
    : [];
}

const CopySchema = z.strictObject({
  sourceId: z.string().min(1),
  id: z.string().min(1),
  campaignId: z.string().min(1),
  name: z.string().trim().min(1).max(100).optional(),
});

/** Copies one of your characters into another campaign, private or shared; the original stays. */
export const copyToCampaign: ManagementCommand<z.infer<typeof CopySchema>> = {
  name: 'copyToCampaign',
  check: (ctx, input) => {
    const parsed = CopySchema.safeParse(input);
    if (!parsed.success) return [{ level: 'block', reason: 'Character copy details are invalid' }];
    const { sourceId, id, campaignId } = parsed.data;
    const source = Object.hasOwn(ctx.characters, sourceId) ? ctx.characters[sourceId] : undefined;
    if (!source || source.build.partyOwner || source.build.playedBy === 'dm')
      return [{ level: 'block', reason: 'Choose one of your own player characters' }];
    const target = Object.hasOwn(ctx.campaigns, campaignId) ? ctx.campaigns[campaignId] : undefined;
    if (!target) return [{ level: 'block', reason: 'That campaign is not on this device' }];
    const name = parsed.data.name ?? source.build.name;
    const invalid = duplicateCharacter.check?.(ctx, { sourceId, id, name }) ?? [];
    if (invalid.length) return invalid;
    if (source.build.campaignId === campaignId)
      return [{ level: 'block', reason: 'This character is already in this campaign' }];
    return [
      {
        level: 'warn',
        reason: `The copy follows ${target.name}'s books and rules, so calculated values may change. Your original character stays unchanged.`,
      },
      ...(target.shared
        ? [{ level: 'warn' as const, reason: `Members of ${target.name} will see the copy.` }]
        : []),
      ...bookWarnings(ctx, source, target),
    ];
  },
  apply: (draft, { sourceId, id, campaignId, name }, ctx) => {
    const source = ctx.characters[sourceId]!.build.name;
    duplicateCharacter.apply(draft, { sourceId, id, name: name?.trim() || source }, ctx);
    draft.characters[id]!.build.campaignId = campaignId;
    draft.characters[id]!.build.playedBy = 'me';
    return `Copy ${source} to ${ctx.campaigns[campaignId]!.name}`;
  },
};

const MoveSchema = z.strictObject({
  characterId: z.string().min(1),
  campaignId: z.string().min(1),
});

/** Moves one of your characters to another campaign, keeping its history. */
export const moveToCampaign: ManagementCommand<z.infer<typeof MoveSchema>> = {
  name: 'moveToCampaign',
  check: (ctx, input) => {
    const parsed = MoveSchema.safeParse(input);
    if (!parsed.success) return [{ level: 'block', reason: 'Character move details are invalid' }];
    const { characterId, campaignId } = parsed.data;
    const record = Object.hasOwn(ctx.characters, characterId)
      ? ctx.characters[characterId]
      : undefined;
    if (!record || record.build.partyOwner || record.build.playedBy === 'dm')
      return [{ level: 'block', reason: 'Choose one of your own player characters' }];
    const target = Object.hasOwn(ctx.campaigns, campaignId) ? ctx.campaigns[campaignId] : undefined;
    if (!target) return [{ level: 'block', reason: 'That campaign is not on this device' }];
    if (record.build.campaignId === campaignId)
      return [{ level: 'block', reason: 'This character is already in this campaign' }];
    const source = ctx.campaigns[record.build.campaignId];
    return [
      {
        level: 'warn',
        reason: `${record.build.name} follows ${target.name}'s books and rules, so calculated values may change.`,
      },
      ...(target.shared
        ? [{ level: 'warn' as const, reason: `Members of ${target.name} will see this character.` }]
        : []),
      ...(source?.shared
        ? [
            {
              level: 'warn' as const,
              reason: `${source.name}'s members will no longer see this character.`,
            },
          ]
        : []),
      ...bookWarnings(ctx, record, target),
    ];
  },
  apply: (draft, { characterId, campaignId }, ctx) => {
    draft.characters[characterId]!.build.campaignId = campaignId;
    return `Move ${ctx.characters[characterId]!.build.name} to ${ctx.campaigns[campaignId]!.name}`;
  },
};

const KeepPrivateSchema = z.strictObject({
  campaignId: z.string().min(1),
  characterIds: z.array(z.string().min(1)).min(1),
  privateId: z.string().min(1),
});

/**
 * Before sharing, characters the owner leaves out move to a private copy of the campaign
 * (same books and rules), so members never see them.
 */
export const keepOutOfSharing: ManagementCommand<z.infer<typeof KeepPrivateSchema>> = {
  name: 'keepOutOfSharing',
  check: (ctx, input) => {
    const parsed = KeepPrivateSchema.safeParse(input);
    if (!parsed.success) return [{ level: 'block', reason: 'Sharing details are invalid' }];
    const { campaignId, characterIds, privateId } = parsed.data;
    const campaign = Object.hasOwn(ctx.campaigns, campaignId)
      ? ctx.campaigns[campaignId]
      : undefined;
    if (!campaign) return [{ level: 'block', reason: 'Campaign does not exist' }];
    if (campaign.shared) return [{ level: 'block', reason: 'This campaign is already shared' }];
    if (Object.hasOwn(ctx.campaigns, privateId))
      return [{ level: 'block', reason: `Campaign "${privateId}" already exists` }];
    const outside = characterIds.some(
      (id) =>
        !Object.hasOwn(ctx.characters, id) ||
        ctx.characters[id]!.build.campaignId !== campaignId ||
        ctx.characters[id]!.build.partyOwner,
    );
    return outside ? [{ level: 'block', reason: 'Choose characters from this campaign' }] : [];
  },
  apply: (draft, { campaignId, characterIds, privateId }, ctx) => {
    const campaign = ctx.campaigns[campaignId]!;
    draft.campaigns[privateId] = {
      ...structuredClone(campaign),
      id: privateId,
      name: `${campaign.name} (private)`,
    };
    for (const id of characterIds) draft.characters[id]!.build.campaignId = privateId;
    const count = characterIds.length;
    return `Keep ${count} character${count === 1 ? '' : 's'} private when sharing ${campaign.name}`;
  },
};

const BenchSchema = z.strictObject({
  characterId: z.string().min(1),
  /** Used only when this device has no Bench yet. */
  benchId: z.string().min(1),
});

/** The device's Bench campaign, if it has one. */
export function findBench(campaigns: Record<string, Campaign>): Campaign | undefined {
  return Object.values(campaigns).find((campaign) => campaign.bench);
}

/**
 * Moves one of your characters to the Bench, a private holding place for characters not in a
 * campaign yet. The first Bench copies the source campaign's rules; later moves add the source's
 * books, so a benched character never loses an allowed choice.
 */
export const moveToBench: ManagementCommand<z.infer<typeof BenchSchema>> = {
  name: 'moveToBench',
  check: (ctx, input) => {
    const parsed = BenchSchema.safeParse(input);
    if (!parsed.success) return [{ level: 'block', reason: 'Character move details are invalid' }];
    const { characterId, benchId } = parsed.data;
    const record = Object.hasOwn(ctx.characters, characterId)
      ? ctx.characters[characterId]
      : undefined;
    if (!record || record.build.partyOwner || record.build.playedBy === 'dm')
      return [{ level: 'block', reason: 'Choose one of your own player characters' }];
    const bench = findBench(ctx.campaigns);
    if (!bench && Object.hasOwn(ctx.campaigns, benchId))
      return [{ level: 'block', reason: `Campaign "${benchId}" already exists` }];
    if (bench?.id === record.build.campaignId)
      return [{ level: 'block', reason: `${record.build.name} is already on the Bench` }];
    const source = ctx.campaigns[record.build.campaignId];
    return source?.shared
      ? [{ level: 'warn', reason: `${source.name}'s members will no longer see this character.` }]
      : [];
  },
  apply: (draft, { characterId, benchId }, ctx) => {
    const record = draft.characters[characterId]!;
    const source = ctx.campaigns[record.build.campaignId];
    let bench = findBench(draft.campaigns as Record<string, Campaign>);
    if (!bench) {
      const base = structuredClone(source ?? Object.values(ctx.campaigns)[0]!);
      delete base.shared;
      delete base.role;
      bench = { ...base, id: benchId, name: 'Bench', bench: true };
      draft.campaigns[benchId] = bench;
    } else if (source) {
      widenBooks(bench, source);
    }
    record.build.campaignId = bench.id;
    return `Move ${record.build.name} to the Bench`;
  },
};

/** Adds the source campaign's books and book parts to the Bench, never removing any. */
function widenBooks(bench: Campaign, source: Campaign) {
  for (const book of source.sources) {
    const parts = source.sourceParts?.[book];
    if (!bench.sources.includes(book)) {
      bench.sources.push(book);
      if (parts) bench.sourceParts = { ...bench.sourceParts, [book]: [...parts] };
      continue;
    }
    const current = bench.sourceParts?.[book];
    if (!current) continue;
    if (!parts) delete bench.sourceParts![book];
    else bench.sourceParts![book] = [...new Set([...current, ...parts])];
  }
}
