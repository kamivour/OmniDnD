import type { RemoteUndoRequest } from '../../sync/provider';

export type UndoState =
  | { kind: 'none' }
  | { kind: 'requested' }
  | { kind: 'accepted' }
  | { kind: 'rejected'; reply: string }
  | { kind: 'undone' }
  | { kind: 'blocked'; reason: string };

/** Where a DM change stands with undo requests: the newest request that names it wins (M58). */
export function undoStateOf(editId: string, requests: readonly RemoteUndoRequest[]): UndoState {
  const request = requests.findLast((row) => row.editIds.includes(editId));
  if (!request) return { kind: 'none' };
  if (!request.decision) return { kind: 'requested' };
  if (!request.decision.accepted) return { kind: 'rejected', reply: request.decision.reply };
  if (!request.result) return { kind: 'accepted' };
  return request.result.status === 'undone'
    ? { kind: 'undone' }
    : { kind: 'blocked', reason: request.result.reason };
}

/** A change can be picked for a new request when nothing is open or done for it. */
export function canAskUndo(state: UndoState, undone: boolean): boolean {
  return !undone && (state.kind === 'none' || state.kind === 'rejected');
}

export function undoStateText(state: UndoState): string | undefined {
  switch (state.kind) {
    case 'none':
      return undefined;
    case 'requested':
      return 'Undo requested';
    case 'accepted':
      return 'Undo accepted · applies on next sync';
    case 'rejected':
      return `Undo rejected${state.reply ? `: ${state.reply}` : ''}`;
    case 'undone':
      return 'Undone at your request';
    case 'blocked':
      return `Could not undo: ${state.reason}`;
  }
}
