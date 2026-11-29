import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import { allStatuses } from './status-links';
import { causedByIds } from './status-model';

const status = (id: string) => allStatuses().find((s) => s.id === id)!;

describe('causedByIds', () => {
  it('lists explicit causes first', () => {
    expect(causedByIds(status('status.blessed'), registry)[0]).toBe('spell.bless');
  });

  it('finds spells whose text names the condition, without duplicates', () => {
    const ids = causedByIds(status('status.poisoned'), registry);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(registry.entries.has(id)).toBe(true);
  });

  it('leaves out spells that remove the effect', () => {
    const poisoned = status('status.poisoned');
    const ids = causedByIds(poisoned, registry);
    for (const id of poisoned.removedBy ?? []) expect(ids).not.toContain(id);
  });
});
