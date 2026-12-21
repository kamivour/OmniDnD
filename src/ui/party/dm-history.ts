import type { RemoteDmEdit } from '../../sync/provider';

/** Each group of DM changes sent for one party character, newest first (M57 T7). */
export function groupDmEdits(edits: readonly RemoteDmEdit[]): RemoteDmEdit[][] {
  const groups = new Map<string, RemoteDmEdit[]>();
  for (const edit of [...edits].sort((a, b) => a.seq - b.seq)) {
    const group = groups.get(edit.groupId) ?? [];
    group.push(edit);
    groups.set(edit.groupId, group);
  }
  return [...groups.values()].reverse();
}
