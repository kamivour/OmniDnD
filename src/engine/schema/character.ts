import { z } from 'zod';
import {
  AbilitySchema,
  AnyRefIdSchema,
  ConditionSchema,
  DamageTypeSchema,
  HitDieSchema,
  NonNegativeInt,
  refId,
  RulesetSchema,
  SCHEMA_VERSION,
  SkillSchema,
  SourcePartSchema,
  SourceSchema,
  SpellTypeSchema,
} from './common';
import { CompanionLiveSchema, CompanionSchema } from './companions';
import { EncounterSchema } from './encounter';
import { CustomItemSchema, FeatureDefensesSchema, ModifierSchema } from './refs';

/** Campaign rules plus layers B (build) and C (live state). DATA.md §4. */

/** D44. `none`: a level adds roll + CON as is. `one`: each level adds at least 1. */
export const HpLevelFloorSchema = z.enum(['none', 'one']);

/** How the person using this device takes part in a campaign (M24). A missing role means player. */
export const CampaignRoleSchema = z.enum(['dm', 'player']);

/** Who plays a character: this person, another player (claimed when they join), or the DM (NPC). */
export const PlayedBySchema = z.enum(['me', 'other', 'dm']);

export const CampaignSchema = z.strictObject({
  id: z.string().min(1),
  schemaVersion: z.literal(SCHEMA_VERSION),
  name: z.string().min(1),
  ruleset: RulesetSchema,
  leveling: z.enum(['xp', 'milestone']),
  hpMethod: z.enum(['average', 'rolled']),
  hpLevelFloor: HpLevelFloorSchema,
  abilityMethod: z.enum(['standard-array', 'point-buy', 'rolled']),
  sources: z.array(SourceSchema).min(1),
  /** Books that use only some parts. A book not listed here uses every part. */
  sourceParts: z.partialRecord(SourceSchema, z.array(SourcePartSchema).min(1)).optional(),
  /** Flags are off unless enabled; choice rules (encumbrance, rests) hold their option name. Read through optionalRules(). */
  optionalRules: z.record(z.string(), z.union([z.boolean(), z.string()])),
  role: CampaignRoleSchema.optional(),
  /** True while this campaign is shared with a party (M24). Mirrors the cloud; not undoable. */
  shared: z.boolean().optional(),
  /** The local Bench: characters not in any campaign yet. Never shared. */
  bench: z.literal(true).optional(),
});

const HpEntrySchema = z.strictObject({
  /** Character level this entry belongs to. */
  level: z.int().min(1).max(20),
  classId: refId('class'),
  /** The die result (or max / average). CON is added by the engine, never stored. */
  value: z.int().min(1).max(12),
  method: z.enum(['max', 'average', 'rolled']),
  /** Locked when the entry is made. Older entries use the campaign floor until frozen. */
  floor: HpLevelFloorSchema.optional(),
});

/** What the player picked for one feature's proficiency choice (Skill Versatility, Lore). */
export const ProficiencyPicksSchema = z.strictObject({
  skills: z.array(SkillSchema).optional(),
  tools: z.array(refId('item')).optional(),
  weapons: z.array(refId('item')).optional(),
  languages: z.array(z.string().trim().min(1)).optional(),
  expertise: z.array(SkillSchema).optional(),
  darkvision: z.literal(true).optional(),
});

export const QuestSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string().trim().min(1),
  status: z.enum(['open', 'done']),
  notes: z.string().optional(),
});
export type Quest = z.infer<typeof QuestSchema>;

export const NpcSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  location: z.string().optional(),
  relationship: z.string().optional(),
  notes: z.string().optional(),
});
export type Npc = z.infer<typeof NpcSchema>;

export const LocationEntrySchema = z.strictObject({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  notes: z.string().optional(),
});
export type LocationEntry = z.infer<typeof LocationEntrySchema>;

export const SessionNoteSchema = z.strictObject({
  id: z.string().min(1),
  date: z.string().trim().min(1),
  title: z.string().optional(),
  text: z.string(),
});
export type SessionNote = z.infer<typeof SessionNoteSchema>;

/** Older saves: a compendium entry the player wants later. New ones go to the wishlist (D286). */
export const PlanSchema = z.strictObject({
  entryId: z.string().min(1),
});
export type Plan = z.infer<typeof PlanSchema>;

export const WISH_TAGS = ['goal', 'item', 'dm'] as const;
export const WishTagSchema = z.enum(WISH_TAGS);
export type WishTag = z.infer<typeof WishTagSchema>;

/** A Wishlist line (D286): a side note, optionally tagged or linked to a compendium entry. */
export const WishSchema = z
  .strictObject({
    id: z.string().min(1),
    text: z.string(),
    tag: WishTagSchema.optional(),
    done: z.boolean().optional(),
    /** Set by Plan this in the Compendium; the line then shows the entry's name. */
    entryId: z.string().min(1).optional(),
  })
  .refine((wish) => wish.text.trim() !== '' || wish.entryId !== undefined, {
    message: 'A wishlist line needs text or a compendium entry',
    path: ['text'],
  });
export type Wish = z.infer<typeof WishSchema>;

export const JournalSchema = z.strictObject({
  personality: z.string().optional(),
  ideals: z.string().optional(),
  bonds: z.string().optional(),
  flaws: z.string().optional(),
  relationships: z.string().optional(),
  backstory: z.string().optional(),
  appearance: z.record(z.string(), z.string()).optional(),
  notes: z.string().optional(),
  quests: z.array(QuestSchema).optional(),
  npcs: z.array(NpcSchema).optional(),
  locations: z.array(LocationEntrySchema).optional(),
  sessionNotes: z.array(SessionNoteSchema).optional(),
  plans: z.array(PlanSchema).optional(),
  wishlist: z.array(WishSchema).optional(),
});
export type Journal = z.infer<typeof JournalSchema>;

export const CharacterBuildSchema = z
  .strictObject({
    id: z.string().min(1),
    schemaVersion: z.literal(SCHEMA_VERSION),
    campaignId: z.string().min(1),
    name: z.string().min(1),
    portrait: z.string().optional(),
    playedBy: PlayedBySchema.optional(),
    /** Set only on a read-only copy of another member's character in a shared campaign. */
    partyOwner: z.strictObject({ userId: z.string().min(1), name: z.string() }).optional(),
    raceId: refId('race'),
    subraceId: refId('race').optional(),
    backgroundId: refId('background'),
    alignment: z.string().optional(),
    classes: z
      .array(
        z.strictObject({
          classId: refId('class'),
          subclassId: refId('subclass').optional(),
          level: z.int().min(1).max(20),
        }),
      )
      .min(1),
    /** Only used when the campaign levels by XP. */
    xp: NonNegativeInt.optional(),
    abilityScores: z.strictObject({
      /** Entered per campaign method. Final score = base + bonuses (computed). */
      base: z.record(AbilitySchema, z.int().min(1).max(30)),
      /** Racial, ASI, feat, item. */
      bonuses: z.array(
        z.strictObject({ source: z.string().min(1), ability: AbilitySchema, value: z.int() }),
      ),
    }),
    /** One entry per character level, locked once added (D15). */
    hpEntries: z.array(HpEntrySchema).min(1),
    proficiencies: z.strictObject({
      saves: z.array(AbilitySchema),
      skills: z.array(SkillSchema),
      /** Skills, or tools by item id. */
      expertise: z.array(z.union([SkillSchema, refId('item')])),
      armor: z.array(z.enum(['light', 'medium', 'heavy', 'shield'])),
      /** Weapon categories or single weapons by item id. */
      weapons: z.array(z.union([z.enum(['simple', 'martial']), refId('item')])),
      tools: z.array(refId('item')),
      languages: z.array(z.string().min(1)),
    }),
    spells: z.array(
      z.strictObject({
        classId: refId('class'),
        known: z.array(refId('spell')),
        prepared: z.array(refId('spell')).optional(),
      }),
    ),
    /** Per-character spell type override, edited in Manage (M4). */
    spellTags: z.record(refId('spell'), z.array(SpellTypeSchema)).optional(),
    favorites: z.array(AnyRefIdSchema),
    /** Extra features only: feats, DM grants, homebrew. Race, class, subclass and background features are derived from refs (D48). */
    featureIds: z.array(refId('feature')),
    /** Spells picked for feats and racial traits, by feature: the class picked (Magic Initiate), the ability when the build cannot show it, and the spells. */
    featSpells: z
      .record(
        refId('feature'),
        z.strictObject({
          classId: refId('class').optional(),
          ability: AbilitySchema.optional(),
          spellIds: z.array(refId('spell')),
        }),
      )
      .optional(),
    /** Skills, tools, languages, expertise or darkvision picked for a race trait or class feature, by feature. */
    proficiencyPicks: z.record(refId('feature'), ProficiencyPicksSchema).optional(),
    choices: z.record(z.string(), z.unknown()),
    items: z.array(
      z.strictObject({
        instanceId: z.string().min(1),
        itemId: refId('item'),
        /** The base weapon or armor the player chose for a magic item with several. */
        baseItemId: refId('item').optional(),
        /** instanceId of the container it sits in. */
        container: z.string().optional(),
        notes: z.string().optional(),
      }),
    ),
    /** Items the player defined, by `item.custom.` id. Absent in older saves. */
    customItems: z.array(CustomItemSchema).optional(),
    journal: JournalSchema,
    /** Pets, mounts, familiars, summons. Absent in older saves: none. */
    companions: z.array(CompanionSchema).optional(),
    overrides: z.array(
      z.strictObject({ path: z.string().min(1), value: z.unknown(), note: z.string() }),
    ),
  })
  .superRefine((build, ctx) => {
    const totalLevel = build.classes.reduce((sum, entry) => sum + entry.level, 0);
    if (totalLevel > 20) {
      ctx.addIssue({ code: 'custom', message: 'Total level is above 20', path: ['classes'] });
    }

    if (build.hpEntries.length !== totalLevel) {
      ctx.addIssue({
        code: 'custom',
        message: `Expected ${totalLevel} HP entries (one per level), got ${build.hpEntries.length}`,
        path: ['hpEntries'],
      });
    }
    const classIds = new Set(build.classes.map((entry) => entry.classId));
    build.hpEntries.forEach((entry, index) => {
      if (entry.level !== index + 1) {
        ctx.addIssue({
          code: 'custom',
          message: `HP entry ${index} should be for level ${index + 1}`,
          path: ['hpEntries', index, 'level'],
        });
      }
      if ((entry.level === 1) !== (entry.method === 'max')) {
        ctx.addIssue({
          code: 'custom',
          message: 'Level 1, and only level 1, takes the maximum hit die',
          path: ['hpEntries', index, 'method'],
        });
      }
      if (!classIds.has(entry.classId)) {
        ctx.addIssue({
          code: 'custom',
          message: `${entry.classId} is not one of the character's classes`,
          path: ['hpEntries', index, 'classId'],
        });
      }
    });

    const instanceIds = new Set<string>();
    build.items.forEach((item, index) => {
      if (instanceIds.has(item.instanceId)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate item instance ${item.instanceId}`,
          path: ['items', index, 'instanceId'],
        });
      }
      instanceIds.add(item.instanceId);
    });

    const customIds = new Set<string>();
    build.customItems?.forEach((item, index) => {
      if (customIds.has(item.id)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate custom item ${item.id}`,
          path: ['customItems', index, 'id'],
        });
      }
      customIds.add(item.id);
    });

    const companionIds = new Set<string>();
    build.companions?.forEach((companion, index) => {
      if (companionIds.has(companion.id)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate companion ${companion.id}`,
          path: ['companions', index, 'id'],
        });
      }
      companionIds.add(companion.id);
    });
  });

/** Times are game seconds since Day 1 00:00 (D46). */
const GameSeconds = NonNegativeInt;

/**
 * Event that ends an effect besides its timer. Turn events name the combat round whose turn
 * start or end removes it; rest events end it when that rest finishes (a long rest also ends
 * short-rest effects).
 */
export const EffectEndsOnSchema = z.discriminatedUnion('event', [
  z.strictObject({ event: z.enum(['turn-start', 'turn-end']), round: z.int().positive() }),
  z.strictObject({ event: z.enum(['short-rest', 'long-rest']) }),
]);

export const ActiveEffectSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string().min(1),
  sourceId: AnyRefIdSchema.optional(),
  /** Absent: lasts until removed. */
  endsAt: GameSeconds.optional(),
  /** Ends when your concentration ends. */
  concentration: z.boolean(),
  conditions: z.array(ConditionSchema),
  modifiers: z.array(ModifierSchema),
  /** Damage resistances and similar; a typed hit applies them, plain damage does not. */
  defenses: FeatureDefensesSchema.optional(),
  endsOn: EffectEndsOnSchema.optional(),
  /** Skill checks this effect rolls with advantage or disadvantage. */
  skillRolls: z.partialRecord(SkillSchema, z.enum(['advantage', 'disadvantage'])).optional(),
  /** A lingering injury: listed on its own and kept until healed. */
  injury: z.literal(true).optional(),
  note: z.string().optional(),
});

export const EconomySchema = z.strictObject({
  actionUsed: z.boolean(),
  bonusUsed: z.boolean(),
  reactionUsed: z.boolean(),
  /** Feet moved this turn. */
  movementUsed: NonNegativeInt,
  /** Extra movement allowances from Dash; absent in legacy/default turns. */
  dashCount: NonNegativeInt.optional(),
  /** Steady Aim sets speed to zero until this turn ends; absent in legacy/default turns. */
  speedZero: z.literal(true).optional(),
  /** Attacks made with this turn's Attack action (Extra Attack); absent before the first. */
  attacksMade: NonNegativeInt.optional(),
  objectInteractionUsed: z.boolean(),
  /** Bonus-action spell rule: a spell was cast as a bonus action this turn. */
  bonusActionSpellCast: z.boolean(),
  /** Bonus-action spell rule: a spell other than a 1-action cantrip was cast this turn. */
  otherSpellCast: z.boolean(),
});

export const PendingConcentrationSaveSchema = z.strictObject({
  /** The damage command's unique event id. */
  id: z.string().min(1),
  dc: z.int().min(10),
});

/** A logged hit whose source may have left an effect; the player records or dismisses it. */
export const HitFollowUpSchema = z.strictObject({
  /** The damage command's unique event id. */
  id: z.string().min(1),
  /** The source as logged: a spell name or the player's note. */
  name: z.string().min(1).max(120),
  sourceId: refId('spell').optional(),
});

/** A recurring cost on the game clock, such as guild dues (M59). Paid or skipped by the player. */
export const UpkeepSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string().min(1).max(60),
  unit: z.enum(['cp', 'sp', 'ep', 'gp', 'pp']),
  amount: z.int().positive().max(1_000_000),
  period: z.enum(['day', 'week', 'month']),
  /** Game time when the next payment is due. */
  dueAt: GameSeconds,
  /** The feature that asks for it, such as Guild Membership. */
  featureId: refId('feature').optional(),
});

export const LiveStateSchema = z
  .strictObject({
    characterId: z.string().min(1),
    schemaVersion: z.literal(SCHEMA_VERSION),
    hp: NonNegativeInt,
    tempHp: NonNegativeInt,
    /**
     * Ordinary Inspiration points, separate from Bardic Inspiration (D287). 2014 rules hold 0 or 1;
     * a campaign house rule allows more. Older saves stored true / false: read as 1 / 0.
     */
    inspiration: z
      .preprocess((value) => (typeof value === 'boolean' ? Number(value) : value), NonNegativeInt)
      .optional(),
    deathSaves: z.strictObject({ success: z.int().min(0).max(3), fail: z.int().min(0).max(3) }),
    hitDiceSpent: z.partialRecord(HitDieSchema, NonNegativeInt),
    /** Index = spell level, so index 0 (cantrips) stays 0. Stores used, not remaining (D6). */
    slotsUsed: z.array(NonNegativeInt).length(10),
    pactSlotsUsed: NonNegativeInt.optional(),
    /** Slots made with sorcery points (Flexible Casting), index = level. Gone after a long rest. */
    createdSlots: z.array(NonNegativeInt).length(10).optional(),
    featureUsesSpent: z.record(refId('feature'), NonNegativeInt),
    /** Free feat and racial castings used, keyed `featureId|spellId`. Absent in older saves. */
    featSpellsUsed: z.record(z.string(), NonNegativeInt).optional(),
    /** Your own concentration (D41). effectId only when the spell put an effect on you. */
    concentration: z
      .strictObject({
        spellId: refId('spell'),
        slotLevel: z.int().min(1).max(9).optional(),
        endsAt: GameSeconds.optional(),
        effectId: z.string().optional(),
        /** Optional in version 1 saves; replacing/ending concentration removes its requests. */
        pendingSaves: z.array(PendingConcentrationSaveSchema).optional(),
      })
      .optional(),
    /** Only effects whose target is this character (D41). */
    effects: z.array(ActiveEffectSchema),
    /** Optional in older saves (M46). */
    hitFollowUps: z.array(HitFollowUpSchema).max(50).optional(),
    /** Recurring costs, absent in older saves (M59). */
    upkeep: z.array(UpkeepSchema).max(30).optional(),
    conditions: z.array(ConditionSchema),
    exhaustion: z.int().min(0).max(6),
    /** Artificer applications, oldest first; absent in older saves. */
    infusions: z
      .array(
        z.strictObject({
          featureId: refId('feature'),
          instanceId: z.string().min(1),
          damageType: DamageTypeSchema.optional(),
          replicaBaseItemId: refId('item').optional(),
          replicaBaseCharges: NonNegativeInt.optional(),
          companionId: z.string().min(1).optional(),
        }),
      )
      .optional(),
    /** Keyed by build item instanceId. */
    items: z.record(
      z.string(),
      z.strictObject({
        qty: NonNegativeInt,
        charges: NonNegativeInt.optional(),
        equipped: z.boolean(),
        attuned: z.boolean(),
        /** A dice regain is due; the player enters the roll or dismisses it (D117). */
        rechargePending: z.literal(true).optional(),
      }),
    ),
    currency: z.strictObject({
      cp: NonNegativeInt,
      sp: NonNegativeInt,
      ep: NonNegativeInt,
      gp: NonNegativeInt,
      pp: NonNegativeInt,
    }),
    clock: z.strictObject({
      seconds: GameSeconds,
      /** Last shared campaign day change this character followed (M61). */
      synced: z.string().min(1).max(80).optional(),
    }),
    /** Keyed by build companion id. Absent in older saves. */
    companions: z.record(z.string(), CompanionLiveSchema).optional(),
    lastLongRestEnd: GameSeconds.optional(),
    /** Weapon instance designated by the optional Monk feature. */
    dedicatedWeaponId: z.string().min(1).optional(),
    /** Artificer spell stored in an identifiable item, independent of that item's own charges. */
    storedSpellItem: z
      .strictObject({
        instanceId: z.string().min(1),
        spellId: refId('spell'),
        limit: z.int().min(2),
        spent: NonNegativeInt,
        restEnd: GameSeconds.optional(),
      })
      .optional(),
    arcaneFirearmId: z.string().min(1).optional(),
    arcaneArmor: z
      .strictObject({
        instanceId: z.string().min(1),
        model: z.enum(['guardian', 'infiltrator']),
      })
      .optional(),
    defensiveFieldArmorId: z.string().min(1).optional(),
    experimentalElixirs: z
      .array(
        z.strictObject({
          id: z.string().min(1),
          result: z.enum([
            'healing',
            'swiftness',
            'resilience',
            'boldness',
            'flight',
            'transformation',
          ]),
        }),
      )
      .optional(),
    combat: z
      .strictObject({
        /** No initiative or turn order (D42). Start Turn advances the round. */
        round: NonNegativeInt,
        /** True between Start Turn and End Turn. */
        turnActive: z.boolean(),
        economy: EconomySchema,
        /** Your initiative total, for reference; the app keeps no turn order (D42, M46). */
        initiative: z.int().optional(),
      })
      .optional(),
    /** The ally/enemy tracker, present while one is running (D141). */
    encounter: EncounterSchema.optional(),
  })
  .superRefine((live, ctx) => {
    if (live.slotsUsed[0] !== 0) {
      ctx.addIssue({ code: 'custom', message: 'Cantrips use no slots', path: ['slotsUsed', 0] });
    }
    if (live.encounter && !live.combat) {
      ctx.addIssue({ code: 'custom', message: 'An encounter needs combat', path: ['encounter'] });
    }
    const effectIds = new Set<string>();
    live.effects.forEach((effect, index) => {
      if (effectIds.has(effect.id)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate effect id ${effect.id}`,
          path: ['effects', index, 'id'],
        });
      }
      effectIds.add(effect.id);
    });
    const effectId = live.concentration?.effectId;
    if (effectId !== undefined && !effectIds.has(effectId)) {
      ctx.addIssue({
        code: 'custom',
        message: `Concentration points to missing effect ${effectId}`,
        path: ['concentration', 'effectId'],
      });
    }
    const saveIds = new Set<string>();
    live.concentration?.pendingSaves?.forEach((save, index) => {
      if (saveIds.has(save.id)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate concentration save ${save.id}`,
          path: ['concentration', 'pendingSaves', index, 'id'],
        });
      }
      saveIds.add(save.id);
    });
  });

export type HpLevelFloor = z.infer<typeof HpLevelFloorSchema>;
export type Campaign = z.infer<typeof CampaignSchema>;
export type CharacterBuild = z.infer<typeof CharacterBuildSchema>;
export type HpEntry = z.infer<typeof HpEntrySchema>;
export type ActiveEffect = z.infer<typeof ActiveEffectSchema>;
export type HitFollowUp = z.infer<typeof HitFollowUpSchema>;
export type Upkeep = z.infer<typeof UpkeepSchema>;
export type EffectEndsOn = z.infer<typeof EffectEndsOnSchema>;
export type Economy = z.infer<typeof EconomySchema>;
export type PendingConcentrationSave = z.infer<typeof PendingConcentrationSaveSchema>;
export type LiveState = z.infer<typeof LiveStateSchema>;
