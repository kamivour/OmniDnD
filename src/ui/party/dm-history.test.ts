import { describe, expect, it } from 'vitest';
import type { RemoteDmEdit } from '../../sync/provider';
import { groupDmEdits } from './dm-history';

const edit = (id: string, seq: number, groupId: string): RemoteDmEdit => ({
  id,
  seq,
  groupId,
  campaignId: 'c',
  characterId: 'hero',
  ownerId: 'ana',
  authorId: 'dm',
  command: 'heal',
  payload: { amount: 1 },
  force: false,
  text: id,
  note: '',
  createdAt: '2026-12-21T10:00:00.000Z',
});

describe('DM history', () => {
  it('groups changes by send, newest group first, in server order inside each group', () => {
    const groups = groupDmEdits([edit('c', 3, 'g2'), edit('a', 1, 'g1'), edit('b', 2, 'g1')]);
    expect(groups.map((group) => group.map((e) => e.id))).toEqual([['c'], ['a', 'b']]);
  });
});
