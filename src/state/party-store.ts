import { useSyncExternalStore } from 'react';
import { createStore } from 'zustand/vanilla';
import type { RemoteMember, JoinRequest, RemoteDmEdit, RemoteUndoRequest } from '../sync/provider';

/** Members of the shared campaigns this device knows, kept from the last party sync. */
export interface PartyState {
  members: RemoteMember[];
  /** Last party sync problem, shown in Campaign Setup. Empty when fine. */
  error: string;
  requests: JoinRequest[];
  owners: Record<string, string>;
  /** Campaign id to whether the DM and co-DMs may change members' characters. */
  dmCanEdit: Record<string, boolean>;
  /** DM changes this account may read, oldest first, with their results (M57). */
  dmEdits: RemoteDmEdit[];
  /** Undo requests for DM changes, oldest first (M58). */
  dmUndos: RemoteUndoRequest[];
}

export const partyStore = createStore<PartyState>(() => ({
  members: [],
  error: '',
  requests: [],
  owners: {},
  dmCanEdit: {},
  dmEdits: [],
  dmUndos: [],
}));

export const usePartyState = (): PartyState =>
  useSyncExternalStore(partyStore.subscribe, partyStore.getState);

const SEAT_ORDER = { dm: 0, co_dm: 1, player: 2 } as const;

/** Members of one campaign: DM, then co-DMs, then players. */
export function membersOf(members: readonly RemoteMember[], campaignId: string): RemoteMember[] {
  return members
    .filter((member) => member.campaignId === campaignId)
    .sort((a, b) => SEAT_ORDER[a.role] - SEAT_ORDER[b.role] || a.name.localeCompare(b.name));
}

/** True for the DM and co-DMs of a campaign (D289). */
export function isCampaignDm(
  members: readonly RemoteMember[],
  campaignId: string,
  userId: string | undefined,
): boolean {
  return members.some(
    (member) =>
      member.campaignId === campaignId &&
      member.userId === userId &&
      (member.role === 'dm' || member.role === 'co_dm'),
  );
}

/** DM edits are on unless the DM turned them off (D288). */
export function dmEditsOn(state: Pick<PartyState, 'dmCanEdit'>, campaignId: string): boolean {
  return state.dmCanEdit[campaignId] ?? true;
}

/** "DM: name" or "DM seat: empty" for a shared campaign; undefined before members load. */
export function dmLabel(members: readonly RemoteMember[], campaignId: string): string | undefined {
  const here = members.filter((member) => member.campaignId === campaignId);
  if (here.length === 0) return undefined;
  const dm = here.find((member) => member.role === 'dm');
  return dm ? `DM: ${dm.name || 'Unnamed player'}` : 'DM seat: empty';
}
