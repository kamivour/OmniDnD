import { describe, expect, it } from 'vitest';
import { CONDITIONS } from '../engine/rules2014';
import { StatusDefSchema, type StatusDef } from '../engine/schema';
import { contentPacks, registry } from './registry';

const statuses = contentPacks.statuses.map((entry) => StatusDefSchema.parse(entry));

describe('data/content/statuses.json', () => {
  it('covers every condition exactly once, plus exhaustion', () => {
    const covered = statuses.flatMap((s) => (s.conditionId ? [s.conditionId] : []));
    expect(new Set(covered).size).toBe(covered.length);
    for (const name of [...CONDITIONS, 'exhaustion'])
      expect(covered, name).toContain(`condition.${name}`);
    expect(covered).toHaveLength(CONDITIONS.length + 1);
    for (const id of covered) expect(registry.entries.get(id)?.kind).toBe('condition');
  });

  it('only references entries that exist', () => {
    for (const status of statuses)
      for (const id of [...(status.removedBy ?? []), ...(status.causedBy ?? [])])
        expect(registry.entries.has(id), `${status.id} -> ${id}`).toBe(true);
  });

  it('gives each term to one status only', () => {
    const owner = new Map<string, string>();
    for (const status of statuses)
      for (const term of status.terms ?? []) {
        expect(owner.get(term), term).toBeUndefined();
        owner.set(term, status.id);
      }
  });

  it('is findable in the registry with a summary or an SRD condition', () => {
    for (const status of statuses) {
      const entry = registry.get('status', status.id) as StatusDef;
      expect(entry.name).toBe(status.name);
      expect(Boolean(entry.summary) || Boolean(entry.conditionId)).toBe(true);
    }
  });

  it('uses 2014 wording only', () => {
    const text = JSON.stringify(statuses).toLowerCase();
    for (const banned of ['heroic inspiration', 'weapon mastery', 'bloodied'])
      expect(text).not.toContain(banned);
  });
});
