import { registry as bundled } from '../../data/registry';
import type { Registry } from '../../engine/registry';
import type { SpellDef, StatusDef } from '../../engine/schema';
import { spellLines } from '../spells/spellbook-model';
import { allStatuses, mentionsStatus } from './status-links';

/** Everything a spell page shows as its text: summary lines, then the SRD text if any. */
export const spellTextOf = (spell: SpellDef) =>
  [...spellLines(spell), spell.fullText ?? ''].join('\n');

/**
 * What grants an effect: the spells and features its entry names, then every other active
 * spell whose text names it (sorted by name). Spells that remove it are left out.
 */
export function causedByIds(status: StatusDef, registry: Registry = bundled): string[] {
  const explicit = status.causedBy ?? [];
  const skip = new Set([...explicit, ...(status.removedBy ?? [])]);
  const naming = [...registry.entries.values()]
    .filter(
      (entry): entry is SpellDef =>
        entry.kind === 'spell' &&
        !entry.retired &&
        !skip.has(entry.id) &&
        mentionsStatus(spellTextOf(entry), status, registry),
    )
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((spell) => spell.id);
  return [...explicit, ...naming];
}

/** The effect page for an active effect: one its source spell or feature grants, or one it is named after. */
export function statusForEffect(
  effect: { name: string; sourceId?: string | undefined },
  registry: Registry = bundled,
): StatusDef | undefined {
  const statuses = allStatuses(registry);
  const name = effect.name.trim().toLowerCase();
  return (
    statuses.find((s) => effect.sourceId !== undefined && s.causedBy?.includes(effect.sourceId)) ??
    statuses.find((s) => s.name.toLowerCase() === name)
  );
}
