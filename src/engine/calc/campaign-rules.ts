import { characterRegistry, type Registry } from '../registry';
import {
  SourcePartSchema,
  type Campaign,
  type CharacterBuild,
  type LiveState,
  type RefEntry,
  type Source,
  type SourcePart,
} from '../schema';

export type EncumbranceRule = 'off' | 'standard' | 'variant';
export type RestRule = 'standard' | 'gritty' | 'epic';

/** Campaign optional rules with their defaults filled in. */
export interface OptionalRules {
  feats: boolean;
  multiclassing: boolean;
  /** Tasha's optional class features. */
  optionalClassFeatures: boolean;
  /** Tasha's customizing your origin. */
  customOrigin: boolean;
  /** House rule: drinking a potion yourself is a bonus action. */
  potionBonusAction: boolean;
  /** House rule (D287): a character may hold more than one Inspiration. */
  inspirationStacks: boolean;
  /** Most Inspiration a character may hold while it stacks, as typed; '' means no cap. */
  inspirationCap: string;
  encumbrance: EncumbranceRule;
  rests: RestRule;
}

/** Off unless enabled; encumbrance and rests start at the Player's Handbook rule. */
export const OPTIONAL_RULE_DEFAULTS: OptionalRules = {
  feats: false,
  multiclassing: false,
  optionalClassFeatures: false,
  customOrigin: false,
  potionBonusAction: false,
  inspirationStacks: false,
  inspirationCap: '',
  encumbrance: 'standard',
  rests: 'standard',
};

const ENCUMBRANCE: readonly EncumbranceRule[] = ['off', 'standard', 'variant'];
const RESTS: readonly RestRule[] = ['standard', 'gritty', 'epic'];

function pick<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

/** Reads a campaign's stored rules; missing or unknown values fall back to the defaults. */
export function optionalRules(campaign: Pick<Campaign, 'optionalRules'>): OptionalRules {
  const stored = campaign.optionalRules;
  const flag = (key: keyof OptionalRules) =>
    typeof stored[key] === 'boolean' ? stored[key] : (OPTIONAL_RULE_DEFAULTS[key] as boolean);
  return {
    feats: flag('feats'),
    multiclassing: flag('multiclassing'),
    optionalClassFeatures: flag('optionalClassFeatures'),
    customOrigin: flag('customOrigin'),
    potionBonusAction: flag('potionBonusAction'),
    inspirationStacks: flag('inspirationStacks'),
    inspirationCap: typeof stored.inspirationCap === 'string' ? stored.inspirationCap : '',
    encumbrance: pick(stored.encumbrance, ENCUMBRANCE, OPTIONAL_RULE_DEFAULTS.encumbrance),
    rests: pick(stored.rests, RESTS, OPTIONAL_RULE_DEFAULTS.rests),
  };
}

/** Most Inspiration a character may hold: 1 by the 2014 rules, the cap or no limit (null) when it stacks. */
export function inspirationLimit(campaign: Pick<Campaign, 'optionalRules'>): number | null {
  const rules = optionalRules(campaign);
  if (!rules.inspirationStacks) return 1;
  const cap = Number(rules.inspirationCap);
  return rules.inspirationCap.trim() !== '' && Number.isInteger(cap) && cap >= 1 ? cap : null;
}

export const SOURCE_NAMES: Record<Source, string> = {
  PHB: "Player's Handbook",
  DMG: "Dungeon Master's Guide",
  XGE: "Xanathar's Guide to Everything",
  TCE: "Tasha's Cauldron of Everything",
  SCC: 'Strixhaven: A Curriculum of Chaos',
  MM: 'Monster Manual',
  VGM: "Volo's Guide to Monsters",
  MTF: "Mordenkainen's Tome of Foes",
  MPMM: 'Mordenkainen Presents: Monsters of the Multiverse',
  HB: 'Homebrew',
};

/** Books every campaign uses: the core rules and the Monster Manual (D274). */
export const ALWAYS_ON_SOURCES: readonly Source[] = ['PHB', 'MM'];

/** Books that only add creatures. Their stat blocks come from a private monster pack (M50). */
export const MONSTER_SOURCES: readonly Source[] = ['MM', 'VGM', 'MTF', 'MPMM'];

/**
 * True when the campaign uses the book. The Monster Manual counts as on even when older
 * campaigns do not list it; every campaign the app makes lists the PHB itself.
 */
export function bookOn(campaign: Pick<Campaign, 'sources'>, source: Source): boolean {
  return source === 'MM' || campaign.sources.includes(source);
}

/** Every book an entry is printed in: pack creatures list each one, other entries have one. */
export function entryBooks(entry: {
  source: Source;
  books?: readonly { source: Source }[] | undefined;
}): Source[] {
  return entry.books?.length ? entry.books.map((book) => book.source) : [entry.source];
}

export const SOURCE_PARTS: readonly SourcePart[] = SourcePartSchema.options;

export const SOURCE_PART_NAMES: Record<SourcePart, string> = {
  options: 'Classes, subclasses and origins',
  feats: 'Feats',
  spells: 'Spells',
  items: 'Magic items',
};

export type SourceRules = Pick<Campaign, 'sources'> & Partial<Pick<Campaign, 'sourceParts'>>;

/** Which part of its book an entry belongs to; conditions and creatures come with the book itself. */
export function entryPart(
  entry: Pick<RefEntry, 'kind'> & { origin?: string },
): SourcePart | undefined {
  switch (entry.kind) {
    case 'spell':
      return 'spells';
    case 'item':
      return 'items';
    case 'feature':
      return entry.origin === 'feat' ? 'feats' : entry.origin === 'item' ? 'items' : 'options';
    case 'class':
    case 'subclass':
    case 'race':
    case 'background':
      return 'options';
    default:
      return undefined;
  }
}

/** The parts a campaign uses from a book; empty when the book is off. */
export function bookParts(campaign: SourceRules, source: Source): readonly SourcePart[] {
  if (!bookOn(campaign, source)) return [];
  return campaign.sourceParts?.[source] ?? SOURCE_PARTS;
}

/**
 * True when the campaign's books, and the parts it uses from them, include this entry.
 * A creature printed in several books shows when any of them is on.
 */
export function sourceAllows(
  campaign: SourceRules,
  entry: Pick<RefEntry, 'kind' | 'source'> & {
    origin?: string;
    retired?: boolean;
    books?: readonly { source: Source }[] | undefined;
  },
): boolean {
  if (entry.retired) return false;
  if (entry.kind === 'creature') return entryBooks(entry).some((book) => bookOn(campaign, book));
  if (!bookOn(campaign, entry.source)) return false;
  const part = entryPart(entry);
  return part === undefined || bookParts(campaign, entry.source).includes(part);
}

/** Books that use the given part. */
export function booksWithPart(campaign: SourceRules, part: SourcePart): Source[] {
  return campaign.sources.filter((source) => bookParts(campaign, source).includes(part));
}

/** Books and parts the next settings would turn off; campaigns may only add them. */
export function sourcesRemoved(current: SourceRules, next: SourceRules): string[] {
  return current.sources.flatMap((source) => {
    if (!next.sources.includes(source)) return [SOURCE_NAMES[source]];
    const after = bookParts(next, source);
    return bookParts(current, source)
      .filter((part) => !after.includes(part))
      .map((part) => `${SOURCE_NAMES[source]}: ${SOURCE_PART_NAMES[part].toLowerCase()}`);
  });
}

/** Drops part lists that name every part, so a full book is stored the same way as before. */
export function normalizeSourceParts(campaign: SourceRules): Campaign['sourceParts'] {
  const entries = Object.entries(campaign.sourceParts ?? {}).filter(
    ([source, parts]) =>
      campaign.sources.includes(source as Source) &&
      parts &&
      SOURCE_PARTS.some((part) => !parts.includes(part)),
  );
  return entries.length
    ? Object.fromEntries(
        entries.map(([source, parts]) => [
          source,
          SOURCE_PARTS.filter((part) => parts!.includes(part)),
        ]),
      )
    : undefined;
}

/** Choices a character keeps from books the campaign no longer enables, by display name. */
export function sourceConflicts(
  campaign: SourceRules & Partial<Pick<Campaign, 'optionalRules'>>,
  build: CharacterBuild,
  registry: Registry,
  live?: Pick<LiveState, 'infusions'>,
): string[] {
  const refs = characterRegistry(registry, build);
  // Replicate Magic Item makes the item through the artificer's own feature, not the item's book.
  const replicas = new Set(
    (live?.infusions ?? []).flatMap(({ instanceId, replicaBaseItemId }) =>
      replicaBaseItemId ? [instanceId] : [],
    ),
  );
  const ids = [
    build.raceId,
    build.subraceId,
    build.backgroundId,
    ...build.classes.flatMap(({ classId, subclassId }) => [classId, subclassId]),
    ...build.spells.flatMap(({ known, prepared }) => [...known, ...(prepared ?? [])]),
    ...build.featureIds,
    ...build.items.flatMap(({ itemId, instanceId }) => (replicas.has(instanceId) ? [] : [itemId])),
  ];
  const notes = new Set<string>();
  for (const id of ids) {
    if (!id) continue;
    const entry = refs.entries.get(id);
    if (!entry || sourceAllows(campaign, entry)) continue;
    notes.add(`${entry.name} (${entry.source})`);
  }
  if (campaign.optionalRules) {
    const rules = optionalRules({ optionalRules: campaign.optionalRules });
    if (
      !rules.customOrigin &&
      build.abilityScores.bonuses.some(({ source }) => source === 'Custom origin')
    )
      notes.add('Custom origin ability bonuses');
    if (!rules.feats)
      for (const id of build.featureIds) {
        const entry = refs.entries.get(id);
        if (entry?.kind === 'feature' && entry.origin === 'feat') notes.add(`${entry.name} (feat)`);
      }
  }
  return [...notes];
}
