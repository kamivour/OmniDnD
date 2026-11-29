import { describe, expect, it } from 'vitest';
import { registry } from '../../data/registry';
import { allStatuses, linkStatuses, mentionsStatus } from './status-links';

const link = (text: string, seen = new Set<string>()) =>
  linkStatuses(text, seen)
    .filter((s) => s.statusId)
    .map((s) => [s.text, s.statusId]);

describe('status links', () => {
  it('links effect names and keeps the rest of the text', () => {
    const segments = linkStatuses('The target is Restrained until it escapes.', new Set());
    expect(segments.map((s) => s.text).join('')).toBe('The target is Restrained until it escapes.');
    expect(segments.find((s) => s.statusId)).toEqual({
      text: 'Restrained',
      statusId: 'status.restrained',
    });
  });

  it('matches whole words only', () => {
    expect(link('A stablehand, unstable footing, the poisonedness.')).toEqual([]);
    expect(link('Poisoned!')).toEqual([['Poisoned', 'status.poisoned']]);
  });

  it('links only the first mention of each effect', () => {
    const seen = new Set<string>();
    expect(link('Prone, then prone again', seen)).toEqual([['Prone', 'status.prone']]);
    expect(link('prone in the next line', seen)).toEqual([]);
    expect(link('but frightened is new', seen)).toEqual([['frightened', 'status.frightened']]);
  });

  it('never links a page to itself when seeded', () => {
    expect(link('You are blinded.', new Set(['status.blinded']))).toEqual([]);
  });

  it('prefers the longer term', () => {
    expect(link('You gain temporary hit points and half cover.')).toEqual([
      ['temporary hit points', 'status.temporary-hit-points'],
      ['half cover', 'status.cover'],
    ]);
  });

  it('shares one status between terms', () => {
    expect(link('Exhausted creatures')).toEqual([['Exhausted', 'status.exhaustion']]);
  });

  it('finds spells that name an effect', () => {
    const poisoned = allStatuses().find((s) => s.id === 'status.poisoned')!;
    expect(mentionsStatus('The target is poisoned for 1 minute.', poisoned)).toBe(true);
    expect(mentionsStatus('Unrelated text', poisoned)).toBe(false);
    expect(registry.entries.has('spell.ray-of-sickness')).toBe(true);
  });
});
