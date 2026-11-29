import type { Registry } from '../registry';
import type { RefKind, Source } from '../schema';
import { ALWAYS_ON_SOURCES, entryBooks } from './campaign-rules';

export interface RulesSearchHit {
  id: string;
  kind: RefKind;
  name: string;
  source: string;
  /** Rules text, shown for conditions and effects. */
  text?: string;
}

const KIND_ORDER: RefKind[] = [
  'condition',
  'status',
  'spell',
  'feature',
  'item',
  'class',
  'subclass',
  'race',
  'background',
  'creature',
];

/**
 * Finds reference entries by name. Names that start with the query come first, then names
 * that contain it; ties follow kind, then name. An empty query returns nothing.
 * With `sources`, entries from books outside that list are hidden. Player's Handbook and
 * Monster Manual entries always show; a creature shows when any book it is printed in is on.
 */
export function searchRules(
  registry: Registry,
  query: string,
  limit = 40,
  sources?: readonly string[],
): RulesSearchHit[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const hits: (RulesSearchHit & { rank: number })[] = [];
  for (const entry of registry.entries.values()) {
    if (entry.kind === 'spell' && entry.retired) continue;
    // A condition's page is its SRD entry, which already has a hit.
    if (entry.kind === 'status' && entry.group === 'condition') continue;
    if (
      sources &&
      !entryBooks(entry).some(
        (book: Source) => ALWAYS_ON_SOURCES.includes(book) || sources.includes(book),
      )
    )
      continue;
    const name = entry.name.toLowerCase();
    const at = name.indexOf(needle);
    if (at < 0) continue;
    const hit: RulesSearchHit & { rank: number } = {
      id: entry.id,
      kind: entry.kind,
      name: entry.name,
      source: entry.source,
      rank: at === 0 ? 0 : 1,
    };
    if (entry.kind === 'condition' && 'fullText' in entry && typeof entry.fullText === 'string') {
      hit.text = entry.fullText;
    }
    if (entry.kind === 'status' && entry.summary) hit.text = entry.summary.effect;
    hits.push(hit);
  }
  hits.sort(
    (a, b) =>
      a.rank - b.rank ||
      KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) ||
      a.name.localeCompare(b.name),
  );
  return hits.slice(0, limit).map((hit) => ({
    id: hit.id,
    kind: hit.kind,
    name: hit.name,
    source: hit.source,
    ...(hit.text === undefined ? {} : { text: hit.text }),
  }));
}
