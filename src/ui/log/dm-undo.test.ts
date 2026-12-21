import { describe, expect, it } from 'vitest';
import type { RemoteUndoRequest } from '../../sync/provider';
import { canAskUndo, undoStateOf, undoStateText } from './dm-undo';

const request = (id: string, extra: Partial<RemoteUndoRequest> = {}): RemoteUndoRequest => ({
  id,
  campaignId: 'c',
  ownerId: 'ana',
  groupId: 'g',
  editIds: ['e1'],
  reason: 'Wrong target',
  createdAt: '2026-12-21T10:00:00.000Z',
  ...extra,
});
const decision = (accepted: boolean, reply = '') => ({ accepted, reply, by: 'dm', at: '' });

describe('undo request state of a DM change', () => {
  it('follows the newest request that names the change', () => {
    expect(undoStateOf('e1', [])).toEqual({ kind: 'none' });
    expect(undoStateOf('e1', [request('r1')])).toEqual({ kind: 'requested' });
    const rejected = request('r1', { decision: decision(false, 'It stands') });
    expect(undoStateText(undoStateOf('e1', [rejected]))).toBe('Undo rejected: It stands');
    expect(canAskUndo(undoStateOf('e1', [rejected]), false)).toBe(true);
    const accepted = request('r2', { decision: decision(true) });
    expect(undoStateOf('e1', [rejected, accepted])).toEqual({ kind: 'accepted' });
    expect(canAskUndo({ kind: 'accepted' }, false)).toBe(false);
    const blocked = {
      ...accepted,
      result: { status: 'blocked' as const, reason: 'changed since' },
    };
    expect(undoStateText(undoStateOf('e1', [blocked]))).toBe('Could not undo: changed since');
    expect(canAskUndo({ kind: 'none' }, true)).toBe(false);
  });
});
