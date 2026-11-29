import { registry as bundled } from '../../data/registry';
import type { Registry } from '../../engine/registry';
import type { StatusDef } from '../../engine/schema';

/** A run of text; `statusId` is set when the run names an effect that has a page. */
export interface StatusSegment {
  text: string;
  statusId?: string;
}

interface Matcher {
  pattern: RegExp;
  idOf: Map<string, string>;
}

const matchers = new WeakMap<Registry, Matcher | null>();

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Every status in the registry, in file order. */
export function allStatuses(registry: Registry = bundled): StatusDef[] {
  return [...registry.entries.values()].filter(
    (entry): entry is StatusDef => entry.kind === 'status',
  );
}

/** One matcher over every status term: whole words, any case, longest term first. */
function matcherFor(registry: Registry): Matcher | null {
  if (matchers.has(registry)) return matchers.get(registry) ?? null;
  const idOf = new Map<string, string>();
  for (const status of allStatuses(registry))
    for (const term of status.terms ?? []) idOf.set(term.toLowerCase(), status.id);
  const terms = [...idOf.keys()].sort((a, b) => b.length - a.length);
  const matcher = terms.length
    ? {
        pattern: new RegExp(
          `(?<![\\p{L}\\p{N}])(${terms.map(escape).join('|')})(?![\\p{L}\\p{N}])`,
          'giu',
        ),
        idOf,
      }
    : null;
  matchers.set(registry, matcher);
  return matcher;
}

/**
 * Splits text into plain runs and effect names. Only the first mention of each effect is
 * linked: `seen` is shared across the lines of one card or page and gains each linked id.
 * Seed it with an effect's own id so a page never links to itself.
 */
export function linkStatuses(
  text: string,
  seen: Set<string>,
  registry: Registry = bundled,
): StatusSegment[] {
  const matcher = matcherFor(registry);
  if (!matcher) return [{ text }];
  const out: StatusSegment[] = [];
  let at = 0;
  for (const found of text.matchAll(matcher.pattern)) {
    const statusId = matcher.idOf.get(found[0].toLowerCase());
    if (!statusId || seen.has(statusId)) continue;
    seen.add(statusId);
    if (found.index > at) out.push({ text: text.slice(at, found.index) });
    out.push({ text: found[0], statusId });
    at = found.index + found[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out.length ? out : [{ text }];
}

/** True when the text names the effect through one of its terms. */
export function mentionsStatus(text: string, status: StatusDef, registry: Registry = bundled) {
  const matcher = matcherFor(registry);
  if (!matcher) return false;
  for (const found of text.matchAll(matcher.pattern))
    if (matcher.idOf.get(found[0].toLowerCase()) === status.id) return true;
  return false;
}
